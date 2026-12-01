import sendMail from "../config/nodemailer.js"
import { sendMailToRecoveryPassword, sendMailToRegister } from "../helpers/sendMail.js"
import Veterinario from "../models/Veterinario.js"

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
        await nuevoVeterinario.save()

        const token = await nuevoVeterinario.createToken()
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
        const veterinarioBDD = await veterinario.findOne({token})
        if(!veterinarioBDD) return res.status(404).json({msg: "Token invalido o cuenta ya confirmada"})

        // Paso 3
        veterinarioBDD.token = null
        veterinarioBDD.confirmado = true
        await veterinarioBDD.save()

        // Paso 4
        res.status(200).json({msg: "Cuenta confimada correctamente"})
        
    } catch (error) {
        console.log(error)
        
    }
}

const recuperarPassword = async (req,res) => {
    try {
        const {email} = req.body

        if(!email) return res.status(404).json({msg: "Debes ingresar un correo electrónico"})
        const veterinarioBDD = await Veterinario.findOne({email})
        
        if(!veterinarioBDD) return res.status(404).json({msg: "El usuario no se encuentra registrado"})
        
        const token = await veterinarioBDD.createToken()
        veterinarioBDD.token = token
        await sendMailToRecoveryPassword(email,token)
        await veterinarioBDD.save()

        res.status(200).json({msg: "Revisa tu correo electrónico para reestablecer tu contraseña"})
    
    } catch (error) {
        console.log(error)
    }
}

const comprobarTokenPassword = async (req,res) => {
    try{
        // Paso 1
        const {token} = req.params
        // Paso 2
        const veterinarioBDD = await Veterinario.findOne({token})
        if(veterinarioBDD ?. token !== token) return res. status(404).json({msg:"Lo sentimos, no se puede validar el token"})    
        // Paso 3
        await veterinarioBDD.save()
        // Paso 4
        res.status(200).json({msg:"Token confirmado, ya puedes crear tu nuevo password"})
    } catch (error) {
        console.log(error);
}
}

const crearNuevoPassword = (req,res) => {
    res.send("Crear nueva contraseña")
}

// Exportación nombrada
export {
    registro,
    confirmarMail,
    recuperarPassword,
    comprobarTokenPassword,
    crearNuevoPassword
}