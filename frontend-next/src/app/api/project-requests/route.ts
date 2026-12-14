import { forwardIntake } from "../intake";

export function POST(request: Request) {
  return forwardIntake("/api/project-requests", request);
}
