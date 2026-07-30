import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 } from 'cloudinary';

@Injectable()
export class CloudinaryService {

  constructor(
    private configService: ConfigService,
  ) {

    v2.config({
      cloud_name: this.configService.get<string>(
        'CLOUDINARY_CLOUD_NAME'
      ),

      api_key: this.configService.get<string>(
        'CLOUDINARY_API_KEY'
      ),

      api_secret: this.configService.get<string>(
        'CLOUDINARY_API_SECRET'
      ),
    });

  }


  async uploadFile(
    file: Express.Multer.File,
    folder: string,
  ) {

    return new Promise<any>((resolve, reject) => {

      const upload = v2.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
        },

        (error, result) => {

          if (error) {
            reject(error);
            return;
          }


          if (!result) {
            reject(
              new Error('Cloudinary upload failed')
            );
            return;
          }


          resolve(result);

        },
      );


      upload.end(file.buffer);

    });

  }


  async deleteFile(
    publicId: string,
  ) {

    return v2
      .uploader
      .destroy(publicId);

  }

}