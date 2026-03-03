import { IoTDataPlaneClient } from "@aws-sdk/client-iot-data-plane";
import { config } from "./env";

export const iotClient = new IoTDataPlaneClient({
  region: config.aws.region,
  endpoint: `https://${config.aws.iotEndpoint}`
});