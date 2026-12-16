// Upload decoder errors may contain private paths or image details. Deliberately
// accept only a public message, not ErrorOptions or a retained cause.
export class InvalidReferenceImageError extends TypeError {
  constructor(message) {
    super(message)
  }
}
