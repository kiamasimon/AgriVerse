import Env from '#start/env'
import { 
  Client, AccountId, PrivateKey, TopicCreateTransaction, TopicMessageSubmitTransaction, TokenCreateTransaction,
  TokenType, TokenSupplyType, TokenMintTransaction, TokenAssociateTransaction, TransferTransaction, Hbar,
  TransactionReceipt, AccountCreateTransaction,
} from '@hashgraph/sdk'

/**
 * Types used across flows
 */
export type Network = 'testnet' | 'mainnet'
export type LogKind =
  | 'biomass_event'
  | 'verification'
  | 'token_minted'
  | 'payment_initiated'
  | 'order_paid'
  | 'payout_sent'

export interface CreateFungibleTokenInput {
  name: string
  symbol: string
  decimals?: number               // default 6
  initialSupply?: number | bigint // default 0; mint later
  treasuryAccountId?: string      // default = operator
  adminKey?: string               // default = operator
  supplyKey?: string              // default = operator
  kycKey?: string                 // optional
  freezeKey?: string              // optional
  wipeKey?: string                // optional
  memo?: string
}

export interface MintInput {
  tokenId: string
  amount: number | bigint
  memo?: string
}

export interface TransferInput {
  tokenId: string
  fromAccountId?: string          // default operator as treasury
  toAccountId: string
  amount: number | bigint
}

/**
 * HederaService
 * - Mock mode: returns deterministic fake objects for local dev
 * - Live mode: uses @hashgraph/sdk for HCS/HTS
 */

export default class HederaService {
  private readonly network: Network
  private readonly operatorId?: AccountId
  private readonly operatorKey?: PrivateKey

  constructor() {
    this.network = (Env.get('HEDERA_NETWORK', 'testnet') as Network) || 'testnet'

    const id = Env.get('HEDERA_ACCOUNT_ID')
    const key = Env.get('HEDERA_PRIVATE_KEY')
    if (!id || !key) {
      throw new Error('HederaService: HEDERA_ACCOUNT_ID and HEDERA_PRIVATE_KEY are required in live mode')
    }
    this.operatorId = AccountId.fromString(id)
    this.operatorKey = PrivateKey.fromString(key)
  }

  /** Build an SDK client in live mode */
  private getClient(): Client {
    const client = this.network === 'mainnet' ? Client.forMainnet() : Client.forTestnet()
    client.setOperator(this.operatorId!, this.operatorKey!)
    return client
  }

  // ============ HCS: Topics + Messages ============

  /** Create a Consensus topic (HCS) */
  public async createTopic(memo = 'BCT-MVP Topic'): Promise<{ topicId: string; receipt: any }> {
    const client = this.getClient()
    const tx = await new TopicCreateTransaction().setTopicMemo(memo).execute(client)
    const receipt = await tx.getReceipt(client)

    // Guard: topicId may be null on failure
    if (!receipt.topicId) {
      throw new Error('Hedera HCS: createTopic returned null topicId (transaction may have failed)')
    }

    return { topicId: receipt.topicId.toString(), receipt }
  }


  /** Submit a message to an HCS topic */
  public async submitMessage(topicId: string, message: string | object): Promise<{ consensusTimestamp: string; receipt: any }> {
    const client = this.getClient()
    const payload = typeof message === 'string' ? message : JSON.stringify(message)
    const tx = await new TopicMessageSubmitTransaction().setTopicId(topicId).setMessage(payload).execute(client)
    const receipt = await tx.getReceipt(client)

    // The receipt for message submit doesn’t include topicId; consensus timestamp is available via record
    const record = await tx.getRecord(client)
    const consensusTimestamp = record?.consensusTimestamp?.toDate()?.toISOString()
    if (!consensusTimestamp) {
      // Fall back to “status only” if record missing time
      return { consensusTimestamp: 'unknown', receipt }
    }
    return { consensusTimestamp, receipt }
  }

  /** Convenience: log an event to HCS with a standard envelope */
  public async logEvent(topicId: string, kind: LogKind, payload: any) {
    const envelope = {
      kind,
      at: new Date().toISOString(),
      payload,
      version: 1,
    }
    return this.submitMessage(topicId, envelope)
  }

  // ============ HTS: Tokens (Fungible BCT) ============

  /**
   * Create a fungible BCT token (decimals default 6, initial supply 0)
   * Returns tokenId string
   */
  public async createFungibleToken(input: CreateFungibleTokenInput): Promise<{ tokenId: string; receipt: TransactionReceipt }> {
    const {
      name, symbol, decimals = 6, initialSupply = 0n, treasuryAccountId, adminKey,
      supplyKey, kycKey, freezeKey, wipeKey, memo,
    } = input

    const client = this.getClient()

    const treasury = treasuryAccountId ? AccountId.fromString(treasuryAccountId) : this.operatorId!
    const admin = adminKey ? PrivateKey.fromString(adminKey) : this.operatorKey!
    const supply = supplyKey ? PrivateKey.fromString(supplyKey) : this.operatorKey!

    const tx = new TokenCreateTransaction()
      .setTokenName(name)
      .setTokenSymbol(symbol)
      .setTokenType(TokenType.FungibleCommon)
      .setSupplyType(TokenSupplyType.Infinite)       // fractional + “infinite” so we can mint after verification
      .setDecimals(decimals)
      .setTreasuryAccountId(treasury)
      .setInitialSupply(typeof initialSupply === 'bigint' ? Number(initialSupply) : Number(initialSupply))
      .setSupplyKey(supply)
      .setAdminKey(admin)

    if (memo) tx.setTokenMemo(memo)
    if (kycKey) tx.setKycKey(PrivateKey.fromString(kycKey))
    if (freezeKey) tx.setFreezeKey(PrivateKey.fromString(freezeKey))
    if (wipeKey) tx.setWipeKey(PrivateKey.fromString(wipeKey))

    const response = await tx.freezeWith(client).sign(admin).then(signed => signed.execute(client))
    const receipt = await response.getReceipt(client)

    if (!receipt.tokenId) {
      throw new Error('HTS: TokenCreate did not return a tokenId')
    }

    return { tokenId: receipt.tokenId.toString(), receipt }
  }

  /** Mint fungible supply for an existing token (amount is in base units considering decimals) */
  public async mintFungible({ tokenId, amount, memo }: MintInput): Promise<{ tokenId: string; newTotalSupply?: string; receipt: TransactionReceipt }> {
 
    const client = this.getClient()
    const tx = new TokenMintTransaction()
      .setTokenId(tokenId)
      .setAmount(typeof amount === 'bigint' ? Number(amount) : Number(amount))

    if (memo) tx.setTransactionMemo(memo)

    const response = await tx.freezeWith(client).sign(this.operatorKey!).then(signed => signed.execute(client))
    const receipt = await response.getReceipt(client)

    if (!receipt.tokenId) {
      // Some SDK versions attach tokenId on receipt; if not, we still know tokenId from input
      return { tokenId, receipt }
    }

    return { tokenId: receipt.tokenId.toString(), newTotalSupply: receipt.totalSupply?.toString(), receipt }
  }

  /** Associate token to a recipient account (requires the recipient’s key) */
  public async associateToken(recipientAccountId: string, recipientPrivateKey: string, tokenId: string): Promise<{ status: string; receipt: TransactionReceipt }> {
    const client = this.getClient()
    const tx = new TokenAssociateTransaction()
      .setAccountId(recipientAccountId)
      .setTokenIds([tokenId])

    const response = await tx.freezeWith(client).sign(PrivateKey.fromString(recipientPrivateKey)).then(signed => signed.execute(client))
    const receipt = await response.getReceipt(client)
    return { status: receipt.status.toString(), receipt }
  }

  /** Transfer fungible tokens */
  public async transferFungible({ tokenId, fromAccountId, toAccountId, amount }: TransferInput): Promise<{ status: string; receipt: TransactionReceipt }> {

    const client = this.getClient()
    // When fromAccountId is omitted, assume treasury = operator
    const from = (fromAccountId ? AccountId.fromString(fromAccountId) : this.operatorId!)!.toString()
    const tx = new TransferTransaction()
      .addTokenTransfer(tokenId, from, -(typeof amount === 'bigint' ? Number(amount) : Number(amount)))
      .addTokenTransfer(tokenId, toAccountId, +(typeof amount === 'bigint' ? Number(amount) : Number(amount)))

    const response = await tx.freezeWith(client).sign(this.operatorKey!).then(signed => signed.execute(client))
    const receipt = await response.getReceipt(client)
    return { status: receipt.status.toString(), receipt }
  }

  // ============ Optional: Custodial sub-account creation ============

  /**
   * Create a simple custodial account (platform-managed) to hold buyer credits.
   * Returns new accountId and its private key (store securely!)
   */
  public async createCustodialAccount(initialHbar = '5'): Promise<{ accountId: string; privateKey: string; receipt: TransactionReceipt }> {
    if (this.mock) {
      return { accountId: `0.0.${Math.floor(Math.random() * 1_000_000)}`, privateKey: `mock-key-${Date.now()}`, receipt: { status: 'SUCCESS', mock: true } as any }
    }

    const client = this.getClient()
    const newKey = PrivateKey.generateED25519()
    const tx = new AccountCreateTransaction()
      .setKey(newKey.publicKey)
      .setInitialBalance(new Hbar(Number(initialHbar)))
    const response = await tx.execute(client)
    const receipt = await response.getReceipt(client)
    if (!receipt.accountId) throw new Error('AccountCreate returned null accountId')
    return { accountId: receipt.accountId.toString(), privateKey: newKey.toStringRaw(), receipt }
  }

  // ============ Opinionated High-level helpers for your MVP ============

  /**
   * High-level: Create + mint BCT for verified tCO2e (converts tCO2e to base units using decimals)
   * - If you pass decimals=6: 1.000000 tCO2e => 1_000_000 base units
   */
  public async tokenizeCredits({tokenName, tokenSymbol, tco2e, decimals = 6, memo,}: {
    tokenName: string 
    tokenSymbol: string
    tco2e: number
    decimals?: number
    memo?: string
  }): Promise<{ tokenId: string; mintedAmountBaseUnits: number | bigint }> {
    const { tokenId } = await this.createFungibleToken({
      name: tokenName,
      symbol: tokenSymbol,
      decimals,
      initialSupply: 0,
      memo,
    })

    const baseUnits = Math.round(Number(tco2e) * Math.pow(10, decimals))
    await this.mintFungible({ tokenId, amount: baseUnits, memo: memo || `Mint for ${tco2e} tCO2e` })
    return { tokenId, mintedAmountBaseUnits: baseUnits }
  }
}
