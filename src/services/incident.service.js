import Counter from '../models/Counter.js';


export const generateIncidentCode = async (department) => {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { department },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  const seq = String(counter.seq).padStart(6, '0');
  return `INC-${department.toUpperCase()}-${year}-${seq}`;
};