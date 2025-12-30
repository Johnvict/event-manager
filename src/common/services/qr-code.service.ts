import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { CONFIG } from 'src/main';

@Injectable()
export class QrCodeService {
  constructor(private readonly httpService: HttpService) {}
  async create(
    code: string,
    type: 'guest' | 'invitation' = 'guest',
  ): Promise<{ buffer: ArrayBuffer }> {
    const response = await this.httpService.axiosRef.get(CONFIG.QR_API.URL, {
      params: {
        data: `${CONFIG.APP.APP_URL}?${type}=${code}`,
        size: `300x300`,
        color: CONFIG.THEME.COLOR.SECONDARY_COLOR,
        bgcolor: CONFIG.THEME.COLOR.PRIMARY_COLOR,
        qzone: '0',
      },
      responseType: 'arraybuffer', // This ensures we get the binary data
    });

    return { buffer: response.data };
  }
}
