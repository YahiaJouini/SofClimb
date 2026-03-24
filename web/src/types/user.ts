export type Role = "employee" | "manager" | "hr"

export type User = {
   id: number
   firstName: string
   lastName: string
   email: string
   role: Role
   image: string
   verified: boolean
}

export const userExample: User = {
   id: 1,
   firstName: "John",
   lastName: "Doe",
   email: "johnDoe@gmail.com",
    role: "employee",
    image: "https://i.pravatar.cc/150?img=1",
    verified: true,
    }