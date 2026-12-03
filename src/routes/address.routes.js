import express from "express";
import { addAddress, deleteAddress, getAddresses } from "../controllers/address.controllers.js";
import {validate} from "../middleware/validate.middleware.js"
import {authMiddleware} from "../middleware/auth.middleware.js"
import { addressSchema } from "../validators/address.validators.js";

const addressRoute = express.Router();



addressRoute.post(
    '/',
    authMiddleware,
    validate(addressSchema),
    addAddress
);

addressRoute.get(
    '/',
    authMiddleware,
    getAddresses
);

addressRoute.delete(
    '/:address_id',
    authMiddleware,
    deleteAddress
)


export default addressRoute;