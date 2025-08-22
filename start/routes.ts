/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import router from '@adonisjs/core/services/router'
const AuthController = () => import('#controllers/auth_controller')
const PostRegisterController = () => import('#controllers/post_register_controller')
const FarmerDashboardController = () => import('#controllers/farmer/dashboard_controller')
const BuyerDashboardController = () => import('#controllers/buyer/dashboard_controller')
const AdminDashboardController = () => import('#controllers/admin/dashboard_controller')
const FarmerBioMassController = () => import('#controllers/farmer/biomass_controller')
const BuyerTokensController = () => import('#controllers/buyer/buyer_tokens_controller')


// Home -> redirect to proper dashboard if logged in
router.get('/', async ({ auth, response }) => {
  if (auth.isAuthenticated) {
    const role = auth.user!.role
    if (role === 'admin') return response.redirect().toRoute('admin.dashboard')
    if (role === 'buyer') return response.redirect().toRoute('buyer.dashboard')
    return response.redirect().toRoute('farmer.dashboard')
  }
  // return response.redirect().toRoute('auth.login')
  return response.redirect().toRoute('home')
})

// Auth
router.get('/login', [AuthController, 'showLogin']).as('auth.login')
router.post('/login', [AuthController, 'login']).as('auth.doLogin')
router.get('/register', [AuthController, 'showRegister']).as('auth.register')
router.post('/register', [AuthController, 'register']).as('auth.doRegister')
router.post('/logout', [AuthController, 'logout']).as('auth.logout')

// Post-register setup
router.get('/post-register', [PostRegisterController, 'show']).middleware([middleware.auth()])
router.post('/post-register/farmer', [PostRegisterController, 'farmer']).middleware([middleware.auth()])
router.post('/post-register/buyer', [PostRegisterController, 'buyer']).middleware([middleware.auth()])

// Dashboards (role-gated)
router.get('/admin/dashboard', [AdminDashboardController, 'index']).middleware([middleware.role(['admin'])]).as('admin.dashboard')
router.get('/farmer/dashboard', [FarmerDashboardController, 'index']).middleware([middleware.role(['farmer'])]).as('farmer.dashboard')
router.get('/buyer/dashboard', [BuyerDashboardController, 'index']).middleware([middleware.role(['buyer'])]).as('buyer.dashboard')


// Farmer
router.get('/farmer/biomass-events', [FarmerBioMassController, 'index']).middleware([middleware.role(['farmer'])]).as('farmer.biomass-events')
router.get('/farmer/biomass-event/:id', [FarmerBioMassController, 'show']).middleware([middleware.role(['farmer'])]).as('farmer.biomass-events.show')
router.get('/farmer/biomass-events/create', [FarmerBioMassController, 'viewCreate']).middleware([middleware.role(['farmer'])]).as('farmer.biomass-events-create')
router.post('/farmer/biomass-events/store', [FarmerBioMassController, 'store']).middleware([middleware.role(['farmer'])]).as('farmer.biomass-events-store')
// End of Farmer


// Buyer
router.get('/buyer/tokens', [BuyerTokensController, 'index']).middleware([middleware.role(['buyer'])]).as('buyer.tokens.index')
router.get('/buyer/tokens/:id', [BuyerTokensController, 'show']).middleware([middleware.role(['buyer'])]).as('buyer.tokens.show')
router.post('/buyer/tokens/:id/buy', [BuyerTokensController, 'buy']).middleware([middleware.role(['buyer'])]).as('buyer.tokens.buy')
// End of Buyer

// Admin

// End of Admin

router.on('/landing').render('pages/home').as('home')
