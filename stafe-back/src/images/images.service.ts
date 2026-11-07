import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types} from 'mongoose';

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

  async uploadForUser(
    file: Express.Multer.File,
    folder: string,
    userId: Types.ObjectId,
  ) {
    const uploaded =
      await this.cloudinaryService.uploadFile(
        file,
        folder,
      );

    try {
      return await this.imageModel.create({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        folder,
        format: uploaded.format,
        width: uploaded.width,
        height: uploaded.height,
        size: uploaded.bytes,
        uploadedBy: userId,
      });
    } catch (error) {
      // Si Mongo falla después de subir a Cloudinary,
      // eliminamos la imagen para evitar archivos huérfanos.
      await this.cloudinaryService.deleteFile(
        uploaded.public_id,
      );

      throw error;
    }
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

  async removeForOwner(
    id: string,
    userId: Types.ObjectId,
  ) {
    const image =
      await this.imageModel.findOne({
        _id: id,
        uploadedBy: userId,
      });

    if (!image) {
      return null;
    }

    await this.cloudinaryService.deleteFile(
      image.publicId,
    );

    return this.imageModel.findByIdAndDelete(
      id,
    );
  }

}