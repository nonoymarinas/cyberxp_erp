export interface AddressReference {
  readonly countries: readonly Country[];
  readonly regions: readonly Region[];
  readonly provinces: readonly Province[];
  readonly cities: readonly City[];
}

export interface Country {
  readonly id: number;
  readonly countryName: string;
}

export interface Region {
  readonly id: number;
  readonly countryId: number;
  readonly regionName: string;
}

export interface Province {
  readonly id: number;
  readonly regionId: number;
  readonly provinceName: string;
}

export interface City {
  readonly id: number;
  readonly provinceId: number;
  readonly cityOrMunicipalName: string;
}