import { IsInt, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePrescriptionItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  medicalRecordId: number | undefined;

  @ApiProperty({ example: 'Amoxicillin' })
  @IsString()
  @IsNotEmpty()
  medicineName: string | undefined;

  @ApiProperty({ example: '500mg' })
  @IsString()
  @IsNotEmpty()
  dosage: string | undefined;

  @ApiProperty({ example: 'Twice a day' })
  @IsString()
  @IsNotEmpty()
  frequency: string | undefined;

  @ApiProperty({ example: '7 days' })
  @IsString()
  @IsNotEmpty()
  duration: string | undefined;

  @ApiProperty({ example: 'Take with food to avoid stomach upset.' })
  @IsString()
  @IsNotEmpty()
  notes: string | undefined;
}

export class CreatePrescriptionItemResponseDto {
  @ApiProperty({ example: 'Prescription item created successfully' })
  message: string | undefined;

  @ApiProperty({ type: CreatePrescriptionItemDto })
  data: CreatePrescriptionItemDto | undefined;
}