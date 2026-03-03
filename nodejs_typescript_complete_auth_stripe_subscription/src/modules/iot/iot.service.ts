import { PublishCommand } from "@aws-sdk/client-iot-data-plane";
import { iotClient } from "../../config/iot";

export class IotService {

  static async publishToDevice(deviceId: string, payload: any) {
    const command = new PublishCommand({
      topic: `devices/${deviceId}/control`,
      qos: 1,
      payload: Buffer.from(JSON.stringify(payload)),
    });

    return iotClient.send(command);
  }

  static async updateDeviceShadow(deviceId: string, state: any) {
    const command = new PublishCommand({
      topic: `$aws/things/${deviceId}/shadow/update`,
      payload: Buffer.from(JSON.stringify({
        state: {
          desired: state
        }
      })),
    });

    return iotClient.send(command);
  }

}