import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import {
  Image,
} from './schemas/image.schema';

import {
  CloudinaryService,
} from './cloudinary/cloudinary.service';


@Injectable()
export class ImagesService {

  constructor(

    @InjectModel(Image.name)
    private readonly imageModel: Model<Image>,


    private readonly cloudinaryService: CloudinaryService,

  ) {}



  async upload(
    file: Express.Multer.File,

    folder: string,

    userId: string,

  ) {


    const uploaded =
      await this.cloudinaryService
        .uploadFile(file, folder);



    return this.imageModel.create({

      url: uploaded.secure_url,

      publicId: uploaded.public_id,

      folder,

      format: uploaded.format,

      width: uploaded.width,

      height: uploaded.height,

      size: uploaded.bytes,

      uploadedBy: userId,

    });

  }



  findAll() {

    return this.imageModel
      .find()
      .populate('uploadedBy');

  }



  findOne(
    id: string,
  ) {

    return this.imageModel
      .findById(id);

  }



  async remove(
    id: string,
  ) {


    const image =
      await this.imageModel
        .findById(id);



    if (!image) {

      return null;

    }



    await this.cloudinaryService
      .deleteFile(
        image.publicId,
      );



    return this.imageModel
      .findByIdAndDelete(id);

  }

}