export class Note {
    constructor(
        public id: number = 0,
        public userId: number = 0,
        public title: string = '',
        public content: string = '',
        public imageUrl?: string,
        public pinned: boolean = false,
        public createdAt: Date = new Date(),
        public updatedAt: Date = new Date(),
    ){}
}