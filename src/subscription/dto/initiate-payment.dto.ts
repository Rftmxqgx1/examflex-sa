import { IsString, IsNumber, IsEnum, IsOptional, Min } from "class-validator";

export enum PaymentMethodEnum {
  PAYSHAP = "payshap",
  CARD = "card",
}

export class InitiatePaymentDto {
  @IsString()
  userSubscriptionId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(PaymentMethodEnum)
  method: PaymentMethodEnum;

  @IsOptional()
  @IsString()
  notes?: string;
}
