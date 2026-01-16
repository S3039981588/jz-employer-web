import { request } from "@/utils/request";
import { useIMStore } from "@/stores/im";
import { decryptCommonData } from "@/utils/decrypt";

export async function getLoginSig() {
  try {
    const imStore = useIMStore();
    const res = await request.Get("/get-im");
    // 解密后端返回的加密数据
    let decryptedData;
    if (res.data) {
      decryptedData = decryptCommonData(res.data);
      console.log("获取IM登录签名成功（已解密）", decryptedData);
    } else {
      decryptedData = res.data;
      console.log("获取IM登录签名成功（未加密）", res.data);
    }

    // 设置userSig和userID，App.vue会自动监听这些变化并执行登录
    imStore.userSig = decryptedData.userSig;
    imStore.userID = decryptedData.imAccount;

    console.log("IM登录参数已设置，等待自动登录");
  } catch (e) {
    console.error("获取IM登录签名失败:", e);
    throw e;
  }
}

export async function getPhrases() {
  const res = await request.Get("/get-phrase-list");
  return res;
}

export async function addPhrase(content) {
  const res = await request.Post("/create-phrase", { content });
  return res;
}

export async function editPhrase(id, content) {
  const res = await request.Post("/update-phrase", { id, content });
  return res;
}

export async function deletePhrase(id) {
  const res = await request.Post("/delete-phrase", { id });
  return res;
}

// 获取客户信息（手机号等）
export async function getCustomerInfo(customerImAccount) {
  const res = await request.Get("/get-customer-info", { params: { customerImAccount } });
  return res;
}
