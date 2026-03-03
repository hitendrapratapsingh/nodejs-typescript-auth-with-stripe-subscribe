export const successResponse = (
  res: any,
  data: any = null,
  message: string = "Success",
  status: number = 200
) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};

export const errorResponse = (
  res: any,
  message: string = "Error",
  status: number = 500,
  errors: any = null
) => {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
};