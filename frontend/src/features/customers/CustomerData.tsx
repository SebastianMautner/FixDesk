export type Customer = {
  id: number;
  surname: string;
  name: string;
  email: string;
  phone: string;
};

export const customerDummy1: Customer = {
    id: 1,
    surname: "Smith",
    name: "Anna",
    email: "anna@example.com",
    phone: "+49 931 3511-6190"
}

export const customerDummy2: Customer = {
    id: 2,
    surname: "Meyer",
    name: "Max",
    email: "max@example.com",
    phone: "+49 931 3511-9402"
}