export type Device = {
  id: number;
  serialNumber: string;
  type: string;
  brand: string;
  model: string;
  customerId: number;
  notes: string;
};

export const deviceDummy1: Device = {
    id: 1,
    serialNumber: "ABC123",
    type: "Phone",
    brand: "Apple",
    model: "iPhone 13",
    customerId: 1,
    notes: "Stupid Phone can't even tell whether it's charging or not"
}

export const deviceDummy2: Device = {
    id: 2,
    serialNumber: "XYZ789",
    type: "Laptop",
    brand: "Dell",
    model: "XPS 13",
    customerId: 2,
    notes: "Dual boots Linux and Windows, even though it REALLY shouldn't"
}