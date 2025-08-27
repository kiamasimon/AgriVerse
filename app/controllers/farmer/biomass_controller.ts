import type { HttpContext } from '@adonisjs/core/http'
// import { schema, rules } from '@adonisjs/validator'
import BiomassEvent from '#models/biomass_event'
import Farmer from '#models/farmer'
import { bioMassValidator } from '#validators/bio_mass'

export default class FarmerBioMassController {
  async index ({ view }: HttpContext) {

    const events = await BiomassEvent.all()
    // console.log(events)
    return view.render('pages/farmer/biomass/list', {events})
  }

  async viewCreate ({view}: HttpContext){
    return view.render('pages/farmer/biomass/create')
  }

  async store ({ request, response, auth, session }: HttpContext){
    try {
      const farmer = await Farmer.findByOrFail('user_id', auth.user!.id)
      const data = request.only([
        'gpsLat', 'gpsLng', 'photos', 'biomassType', 'biomassAmountKg', 'pyrolysisDate', 'estimatedBiocharKg'
      ])

      const d = {
        ...data,
        farmerId: farmer.id,
      }

      await bioMassValidator.validate(d)

      const biomassEvent = await BiomassEvent.create(d)

      session.flash({ success: 'Biomass event created successfully!' })
      return response.redirect().toRoute('farmer.biomass-events.show', { id: biomassEvent.id })
    } catch (error) {
      console.log(error)
      session.flash({ error: 'Failed to create biomass event' })
      return response.redirect().back()
    }
  }

  async show ({params, view}: HttpContext){

    const bio_mass_event = await BiomassEvent.findOrFail(params.id)

    return view.render('pages/farmer/biomass/detail', {bio_mass_event})
  }

  async destroy({ params, response }: HttpContext) {
    const id = params.id
    const bio_mass_event = await BiomassEvent.find(id)

    if (!bio_mass_event) {
      return response.notFound({ message: 'Farmer not found' })
    }
    await bio_mass_event.delete()

    return response.ok({ message: 'Farmer deleted successfully' })
  }
}
