import {Router} from 'express'
import { registro, confirmarMail, recuperarPassword, comprobarTokenPassword, crearNuevoPassword, login, perfil } from '../controllers/veterinario_controller.js'
import {verificarTokenJWT} from "../middlewares/JWT.js"

const router = Router()

// Rutas Públicas
router.post('/registro', registro)
router.get("/confirmar/:token", confirmarMail)

router.post("/recuperarpassword", recuperarPassword)
router.get("/recuperarpassword/:token", comprobarTokenPassword)
router.post("/nuevopassword/:token", crearNuevoPassword)

router.post("/veterinario/login", login)

// Rutas Privadas
router.get("/perfil", verificarTokenJWT, perfil)

export default router