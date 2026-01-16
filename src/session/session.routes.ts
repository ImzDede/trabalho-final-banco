import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";
import { validate } from "../middlewares/validateMiddleware";
import { SessionController } from "./session.controllers";
import { 
    sessionCreateSchema, 
    sessionListSchema, 
    sessionRescheduleSchema, 
    sessionTargetIdParamSchema, 
    sessionUpdateSchema, 
    sessionUpdateStatusSchema 
} from "./session.schema";

const router = Router();
const controller = new SessionController();

router.use(authMiddleware);

router.post('/', validate(sessionCreateSchema, 'body'), controller.create);
router.get('/', validate(sessionListSchema, 'query'), controller.list);

router.use('/:targetId', validate(sessionTargetIdParamSchema, 'params'));

router.get('/:targetId', controller.getById);
router.put('/:targetId', validate(sessionUpdateSchema, 'body'), controller.update);
router.put('/:targetId/reschedule', validate(sessionRescheduleSchema, 'body'), controller.reschedule);
router.patch('/:targetId/status', validate(sessionUpdateStatusSchema, 'body'), controller.updateStatus);
router.delete('/:targetId', controller.delete);

export default router;