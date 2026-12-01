import {Router} from 'express'

import { registro, confirmarMail } from '../controllers/veterinario_controller.js'

const router = Router()


router.post('/registro', registro)
router.get("/confirmar/:token", confirmarMail)


export default router