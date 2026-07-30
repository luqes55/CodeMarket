import { IsString } from 'class-validator';

export class UploadImageDto {

  @IsString()
  folder: string;

}