export interface ISignUp {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface IConfirmEmail {
  email: string;
  otp: string;
}

export interface ISignIn {
  email: string;
  password: string;
}

export interface IForgotPassword {
  email: string;
}

export interface IConfirmForgotPassword {
  email: string;
  otp: string;
  password: string;
  confirmPassword: string;
}
