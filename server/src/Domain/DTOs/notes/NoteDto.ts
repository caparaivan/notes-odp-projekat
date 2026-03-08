export class NoteDto {
  constructor(
    public id: number,
    public title: string,
    public content: string,
    public imageUrl?: string,
    public pinned: boolean = false,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}