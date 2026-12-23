import {
  createPlan as createPlanService,
  getPlansByUser,
  getPlanById as getPlanByIdService,
  updatePlan as updatePlanService,
  deletePlan as deletePlanService,
} from "../services/planService.js";

export const getAllPlans = async (req, res, next) => {
  try {
    const plans = await getPlansByUser(req.userId);
    res.status(200).json({ message: "Plans fetched successfully", plans });
  } catch (error) {
    next(error);
  }
};

export const createPlan = async (req, res, next) => {
  try {
    const plan = await createPlanService(req.userId, req.body);
    res.status(201).json({ message: "Plan created successfully", plan });
  } catch (error) {
    next(error);
  }
};

export const getPlanById = async (req, res, next) => {
  try {
    const plan = await getPlanByIdService(req.userId, req.params.id);
    res.status(200).json({ message: "Plan fetched successfully", plan });
  } catch (error) {
    next(error);
  }
};

export const updatePlan = async (req, res, next) => {
  try {
    const plan = await updatePlanService(req.userId, req.params.id, req.body);
    res.status(200).json({ message: "Plan updated successfully", plan });
  } catch (error) {
    next(error);
  }
};

export const deletePlan = async (req, res, next) => {
  try {
    await deletePlanService(req.userId, req.params.id);
    res.status(200).json({ message: "Plan deleted successfully" });
  } catch (error) {
    next(error);
  }
};
