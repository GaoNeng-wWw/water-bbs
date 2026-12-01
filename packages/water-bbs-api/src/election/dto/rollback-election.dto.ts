import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class RollbackElectionDTO {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  title: string;
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  reason: string;
  @IsNotEmpty()
  @IsDateString()
  @ApiProperty()
  proposalEndAt: string;
  @IsBoolean()
  @IsOptional()
  @ApiProperty()
  emergency?: boolean;
}
