import { Router } from "express";
import { PatientController } from "./patient.controller";
import { authMiddleware } from "../middlewares/authMiddleware";
import { validate } from "../middlewares/validateMiddleware";
import { 
    createPatientSchema, 
    patientIdParamSchema, 
    patientListSchema, 
    updatePatientSchema 
} from "./patient.schema";

const router = Router();
const controller = new PatientController();

router.use(authMiddleware);

router.post('/', validate(createPatientSchema, 'body'), controller.create);
router.get('/', validate(patientListSchema, 'query'), controller.list);

router.use('/:id', validate(patientIdParamSchema, 'params'));

router.get('/:id', controller.getById);
router.put('/:id', validate(updatePatientSchema, 'body'), controller.update);
router.delete('/:id', controller.delete);

export default router;