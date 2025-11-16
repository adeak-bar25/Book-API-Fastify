export default class ErrorResponse {
  constructor(public text: string, public code: string, public at: string | null) {}
}
