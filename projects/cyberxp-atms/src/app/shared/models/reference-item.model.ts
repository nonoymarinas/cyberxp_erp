export interface ReferenceItem<
  TValue extends number | string = number
> {
  id: TValue;
  name: string;
  code: string | null;
  disabled?: boolean;
}