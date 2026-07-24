import { IsString, IsOptional, IsBoolean } from "class-validator";

export class CreateSubscriptionDto {
  @IsString()
  planCode: string;

  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;
}
