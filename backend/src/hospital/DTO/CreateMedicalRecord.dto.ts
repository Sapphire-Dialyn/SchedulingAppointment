import { IsInt, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateMedicalRecordDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  userId: number | undefined;

  @ApiProperty({ example: 'Patient reports sore throat and cough for 3 days.' })
  @IsString()
  historyPresentIllness: string | undefined;

  @ApiProperty({ example: 'Sore throat' })
  @IsString()
  chiefComplaint: string | undefined;

  @ApiProperty({ example: 'Pharyngitis' })
  @IsString()
  diagnosis: string | undefined;

  @ApiProperty({ example: 'Rapid strep test: Positive' })
  @IsString()
  testResult: string | undefined;

  @ApiProperty({ example: 'Prescribed antibiotics. Advised rest and fluids.' })
  @IsString()
  doctorNotes: string | undefined;

  @ApiProperty({ example: '7-day course of Amoxicillin' })
  @IsString()
  treatmentPlan: string | undefined;

  @ApiProperty({ example: 'Full recovery within 10 days' })
  @IsString()
  treatmentGoals: string | undefined;
}

export class CreateMedicalRecordResponseDto {
    @ApiProperty({ type: CreateMedicalRecordDto })
    medicalRecord: CreateMedicalRecordDto | undefined;

    @ApiProperty({ example: 'Medical record created successfully.' })
    message: string | undefined;
}
