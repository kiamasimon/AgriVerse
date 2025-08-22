import vine from '@vinejs/vine'

export const bioMassValidator = vine.compile(
  vine.object({
    farmerId: vine.number().withoutDecimals().positive().optional(),
    gpsLat: vine.number().min(-90).max(90).optional().nullable(),
    gpsLng: vine.number().min(-180).max(180).optional().nullable(),
    biomassType: vine.string().trim().minLength(1).maxLength(255),
    biomassAmountKg: vine.number().min(0),
    pyrolysisDate: vine.date({ formats: ['YYYY-MM-DD'] }),
    estimatedBiocharKg: vine.number().min(0),
    verified: vine.boolean().optional(),
    verificationId: vine.number().withoutDecimals().positive().optional().nullable(),
    hcsTopicId: vine.string().trim().optional().nullable(),

    // Optional multi-file upload (e.g. <input type="file" name="photos" multiple>)
    photos: vine
      .array(vine.file({ size: '5mb', extnames: ['jpg', 'jpeg', 'png', 'webp'] }))
      .optional(),
  })
)
