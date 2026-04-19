import moment from "moment";
import { sortObject } from "../../utils/vnpay-sort";
import { ForbiddenRequestError } from "../../core/error";

class VnPayService {
  createCheckoutUrl = async (
    customerId: string,
    purchaseInfo: any,
    ipAddr: string,
  ) => {
    // TODO: base on purchase info, get correct field later
    let vnPayOrderId = `${purchaseInfo.id}-${Date.now()}`;
    let amount = purchaseInfo.price * 100;
    let bankCode = "";

    // TODO: base on customer language preference, get correct locale and currCode
    let locale = "vi";
    let currCode = "VND";

    let date = new Date();
    let createDate = moment(date).format("YYYYMMDDHHmmss");
    let tmnCode = process.env.VNPAY_TMN_CODE;
    let secretKey = process.env.VNPAY_SECRET;
    let vnpUrl = process.env.VNPAY_URL;
    let returnUrl = process.env.VNPAY_RETURN_URL;
    let vnp_Params: any = {};
    vnp_Params["vnp_Version"] = "2.1.0";
    vnp_Params["vnp_Command"] = "pay";
    vnp_Params["vnp_TmnCode"] = tmnCode;
    vnp_Params["vnp_Locale"] = locale;
    vnp_Params["vnp_CurrCode"] = currCode;
    vnp_Params["vnp_TxnRef"] = vnPayOrderId;
    vnp_Params["vnp_OrderInfo"] = "Payment for transaction ID:" + vnPayOrderId;
    vnp_Params["vnp_OrderType"] = "other";
    vnp_Params["vnp_Amount"] = amount;
    vnp_Params["vnp_ReturnUrl"] = returnUrl;
    vnp_Params["vnp_IpAddr"] = ipAddr;
    vnp_Params["vnp_CreateDate"] = createDate;
    if (bankCode !== null && bankCode !== "") {
      vnp_Params["vnp_BankCode"] = bankCode;
    }

    vnp_Params = sortObject(vnp_Params);
    const querystring = require("qs");
    let signData = querystring.stringify(vnp_Params, { encode: false });
    let crypto = require("crypto");
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
    vnp_Params["vnp_SecureHash"] = signed;
    vnpUrl += "?" + querystring.stringify(vnp_Params, { encode: false });
    return vnpUrl;
  };
  handleResultCallback = async (vnp_Params: any) => {
    let secureHash = vnp_Params["vnp_SecureHash"];

    delete vnp_Params["vnp_SecureHash"];
    delete vnp_Params["vnp_SecureHashType"];

    vnp_Params = sortObject(vnp_Params);

    let secretKey = process.env.VNPAY_SECRET;

    let querystring = require("qs");
    let signData = querystring.stringify(vnp_Params, { encode: false });
    const [purchaseId, date] = vnp_Params.vnp_TxnRef.split("-");
    try {
      let crypto = require("crypto");
      let hmac = crypto.createHmac("sha512", secretKey);
      let signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
      if (secureHash != signed) {
        // Invalid signature
        throw new ForbiddenRequestError("Invalid signature");
      }
      if (
        vnp_Params.vnp_ResponseCode == "00" &&
        vnp_Params.vnp_TransactionStatus == "00"
      ) {
        // User pay successfully,
        // TODO: Update logic here
      } else if (vnp_Params.vnp_ResponseCode == "24") {
        // User actively cancel payment in Gateway
        // TODO: Cancel logic here
      } else {
        // Other error
      }
    } catch (error) {
      console.log(error);
    }
  };
}

export default new VnPayService();
