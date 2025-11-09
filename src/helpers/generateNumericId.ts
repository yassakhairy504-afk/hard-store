import { v4 as uuidv4 } from "uuid";

function generateNumericId(length: number) {
  return uuidv4().replace(/\D/g, "").slice(0, length);
}

export default generateNumericId;
