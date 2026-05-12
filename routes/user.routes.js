import express from "express";
import isauth from "../middleware/userAuth.js";
import { getcurrentuser, getAllUsers, editProfile } from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.js";

const router = express.Router();

router.get("/current", isauth, getcurrentuser);
router.get("/all", isauth, getAllUsers);
router.put("/edit", isauth, upload.single("image"), editProfile);

export default router;