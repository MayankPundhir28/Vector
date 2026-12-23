import {
  getSubjectsByPlan,
  createSubject as createSubjectService,
  updateSubject as updateSubjectService,
  deleteSubject as deleteSubjectService,
} from "../services/subjectService.js";

export const getSubjects = async (req, res, next) => {
  try {
    const subjects = await getSubjectsByPlan(req.userId, req.params.planId);
    res
      .status(200)
      .json({ message: "Subjects fetched successfully", subjects });
  } catch (error) {
    next(error);
  }
};

export const createSubject = async (req, res, next) => {
  try {
    const subject = await createSubjectService(
      req.userId,
      req.params.planId,
      req.body ?? {},
    );
    res.status(201).json({ message: "Subject created successfully", subject });
  } catch (error) {
    next(error);
  }
};

export const updateSubject = async (req, res, next) => {
  try {
    const subject = await updateSubjectService(
      req.userId,
      req.params.id,
      req.body ?? {},
    );
    res.status(200).json({ message: "Subject updated successfully", subject });
  } catch (error) {
    next(error);
  }
};

export const deleteSubject = async (req, res, next) => {
  try {
    await deleteSubjectService(req.userId, req.params.id);
    res.status(200).json({ message: "Subject deleted successfully" });
  } catch (error) {
    next(error);
  }
};
