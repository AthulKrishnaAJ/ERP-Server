import { loginService } from "../service/authService.js";
import { STATUS } from "../utils/statusCodes.js";


export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const respone = await loginService(email, password);
    res.status(STATUS.OK).json(respone);
  } catch (error) {
    next(error);
  }
};

export const me = (req, res) => res.json(req.user);
