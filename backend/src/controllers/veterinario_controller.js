import sendMail from "../config/nodemailer.js"
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import Veterinario from "../models/Veterinario.js"
import { crearTokenJWT, verificarTokenJWT} from "../middlewares/JWT.js"

const registro = async (req,res)=>{
    try {
        // PASO 1 
        const {email,password} = req.body
        
        // PASO 2 
        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        const verificarEmailBDD = await Veterinario.findOne({email})
        if(verificarEmailBDD) return res.status(400).json({msg:"Lo sentimos, el email ya se encuentra registrado"})
        
        // PASO 3 
        const nuevoVeterinario = new Veterinario(req.body)
        nuevoVeterinario.password = await nuevoVeterinario.encryptPassword(password)

        const token = await nuevoVeterinario.createToken()
        nuevoVeterinario.token = token
        await sendMailToRegister(email,token)
        await nuevoVeterinario.save()

        // PASO 4
        res.status(201).json({msg:"Revisa tu correo para confirmar tu cuenta"})

    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const confirmarMail = async (req,res) => {
    try {
        // Paso 1 
        const {token} = req.params

        // Paso 2
        if(!token) return res.status(404).json({msg: "Lo sentimos, no se puede validar la cuenta"})
        const veterinarioBDD = await Veterinario.findOne({token})
        if(!veterinarioBDD) return res.status(404).json({msg: "Token inválido o cuenta ya confirmada"})

        // Paso 3
        veterinarioBDD.token = null
        veterinarioBDD.confirmado = true
        await veterinarioBDD.save()

        // Paso 4
        res.status(200).json({msg: "Cuenta confirmada correctamente"})
        
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const recuperarPassword = async (req,res) => {
    try {
        const {email} = req.body

        if(!email) return res.status(400).json({msg: "Debes ingresar un correo electrónico"})
        const veterinarioBDD = await Veterinario.findOne({email})
        
        if(!veterinarioBDD) return res.status(404).json({msg: "El usuario no se encuentra registrado"})
        
        const token = await veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email,token)
        await veterinarioBDD.save()

        res.status(200).json({msg: "Revisa tu correo electrónico para reestablecer tu contraseña"})
    
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const comprobarTokenPassword = async (req,res) => {
    try{
        // Paso 1
        const {token} = req.params
        // Paso 2
        if(!token) return res.status(404).json({msg:"Lo sentimos, no se puede validar el token"})
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg:"Lo sentimos, no se puede validar el token"})    
        // Paso 3
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({msg:"Token confirmado, ya puedes crear tu nuevo password"})
    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}

const crearNuevoPassword = async (req,res) => {
    try{
        const {password, confirmpassword} = req.body
        const {token} = req.params

        if (!password || !confirmpassword) return res.status(400).json({msg:"Debes llenar todos los campos"})        
        if(password !== confirmpassword) return res.status(400).json({msg:"Las contraseñas no coinciden"})
        if(!token) return res.status(404).json({msg:"No se puede validar el token"})

        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD?.token !== token) return res.status(404).json({msg:"No se puede validar el token"})

        veterinarioBDD.token = null
        veterinarioBDD.password = await veterinarioBDD.encryptPassword(password)
        await veterinarioBDD.save()

        res.status(200).json({msg:"Ya puedes iniciar sesión con tu nuevo password"})

    } catch (error) {
        console.log(error)
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
    }
}


const login = async (req, res) => {

    try {

        const {email, password} = req.body

        if (Object.values(req.body).includes("")) return res.status(400).json({msg:"Lo sentimos, debes llenar todos los campos"})
        
        const veterinarioBDD = await Veterinario.findOne({email})
        if(!veterinarioBDD) return res.status(404).json({msg:"El usuario no se encuentra registrado"})
        
        if(!veterinarioBDD.confirmEmail) return res.status(403).json({msg:"Debes verificar tu cuenta antes de iniciar seison"})
        
        const verificarPassword = await veterinarioBDD.matchPassword(password)
        
        if(!verificarPassword) return res.status(401).json({msg: "El password no es correcto"})
        
        const {nombre, apellido, direccion, telefono, _id, rol} = veterinarioBDD
        
        const token = crearTokenJWT(veterinarioBDD._id, veterinarioBDD.rol)

        res.status(200).json({
            rol,
            nombre,
            apellido,
            direccion,
            telefono,
            _id,
            email:veterinarioBDD.email,
            token

        })

        
    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
        
    }
}


const perfil = (req, res) => {
     try {

        

        const {token, confirmEmail, createdAt, updatedAt, __v, ...datosPerfil } = res.veterinarioHeader
        
        res.status(200).json(datosPerfil)

    } catch (error) {
        res.status(500).json({ msg: `❌ Error en el servidor - ${error}` })
        
    }
}


// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword,
    login,
    perfil
}