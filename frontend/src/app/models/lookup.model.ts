export interface Country {
  id: number;
  countryName: string;
  countryCode: string;
}

export interface State {
  id: number;
  stateName: string;
  stateCode: string;
  countryId: number;
  countryName?: string;
}

export interface Hobby {
  id: number;
  name: string;
}
