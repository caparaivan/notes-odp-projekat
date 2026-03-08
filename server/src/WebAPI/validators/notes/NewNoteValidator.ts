export interface NewNoteDTO {
  userId: number;
  title: string;
  content: string;
  imageUrl?: string;
  pinned?: boolean;
}

export class NewNoteValidator {
  static validate(payload: any): NewNoteDTO {
    const errors: string[] = [];

    // userId
    if (payload.userId == null || typeof payload.userId !== "number") {
      errors.push("userId je obavezan i mora biti broj");
    }

    // title
    if (typeof payload.title !== "string" || !payload.title.trim()) {
      errors.push("title je obavezan i ne sme biti prazan string");
    }

    // content
    if (typeof payload.content !== "string") {
      errors.push("content je obavezan i mora biti string");
    }

    // imageUrl
    if (
      payload.imageUrl != null &&
      typeof payload.imageUrl !== "string"
    ) {
      errors.push("imageUrl, ako postoji, mora biti string");
    }

    // pinned
    if (
      payload.pinned != null &&
      typeof payload.pinned !== "boolean"
    ) {
      errors.push("pinned, ako postoji, mora biti boolean");
    }

    if (errors.length) {
      // možeš da prilagodiš Error klasu ili status
      throw Object.assign(new Error("Neispravan payload"), {
        status: 400,
        details: errors,
      });
    }

    return {
      userId: payload.userId,
      title: payload.title.trim(),
      content: payload.content,
      imageUrl: payload.imageUrl,
      pinned: payload.pinned,
    };
  }
}
