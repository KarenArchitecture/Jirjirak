import { forwardIntake } from "../intake";

export function GET() {
  return forwardIntake("/api/service-categories");
}
