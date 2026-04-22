<template>
  <div class="position-detail-container">
    <el-card class="detail-card">
      <template #header>
        <div class="card-header">
          <h2>发布职位</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px" class="position-form">
        <el-form-item label="职位类型" prop="cate">
          <el-select v-model="formData.cate" placeholder="请选择职位类型" :disabled="type === 'view'">
            <el-option v-for="item in jobCateList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="二级分类" prop="secondCateId">
          <el-select v-model="formData.secondCateId" placeholder="请先选择职位类型"
            :disabled="type === 'view' || !formData.cate">
            <el-option v-for="item in secondCateList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="职位名称" prop="name">
          <el-input :disabled="type === 'view'" v-model="formData.name" placeholder="请输入职位名称" maxlength="50" />
        </el-form-item>

        <el-form-item label="职位描述" prop="postDesc">
          <el-input v-if="type !== 'view'" v-model="formData.postDesc" type="textarea" :rows="6"
            placeholder="请详细描述职位的责任和工作内容" maxlength="1000" />
          <div v-else class="rich-text-view is-disabled" v-html="formData.postDesc"></div>
        </el-form-item>

        <el-form-item label="职位要求" prop="postRequire">
          <el-input :disabled="type === 'view'" v-model="formData.postRequire" type="textarea" :rows="6"
            placeholder="请描述应聘人员的要求" maxlength="500" />
        </el-form-item>

        <el-form-item label="结薪方式" prop="salarySettlementWay">
          <el-select v-model="formData.salarySettlementWay" placeholder="请选择结薪方式" :disabled="type === 'view'">
            <el-option v-for="item in salarySettlementWayList" :key="item.value" :label="item.label"
              :value="item.value" />
          </el-select>
        </el-form-item>

        <el-form-item label="薪资设置">
          <el-checkbox v-model="formData.salaryFace" :disabled="type === 'view'">面议</el-checkbox>
        </el-form-item>

        <template v-if="!formData.salaryFace">
          <el-form-item label="薪资范围" prop="salaryMin">
            <div class="salary-range">
              <el-input-number v-model="formData.salaryMin" :min="1" :precision="0" placeholder="最小值"
                class="salary-input" :disabled="type === 'view'" />
              <span class="range-separator">-</span>
              <el-input-number v-model="formData.salaryMax" :min="formData.salaryMin || 1" :precision="0"
                placeholder="最大值" class="salary-input" :disabled="type === 'view'" />
              <el-select v-model="formData.salaryUnit" style="width: 120px" :disabled="type === 'view'">
                <el-option v-for="item in salaryUnitList" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
          </el-form-item>
        </template>

        <el-form-item label="年龄要求" prop="ageMin">
          <div class="age-range">
            <el-input-number v-model="formData.ageMin" :min="1" :max="100" :precision="0" placeholder="最小年龄（不填不限）"
              class="age-input" :disabled="type === 'view'" />
            <span class="range-separator">-</span>
            <el-input-number v-model="formData.ageMax" :min="formData.ageMin || 1" :max="100" :precision="0"
              placeholder="最大年龄（不填不限）" class="age-input" :disabled="type === 'view'" />
          </div>
        </el-form-item>

        <el-form-item label="性别要求" prop="sex">
          <el-radio-group v-model="formData.sex" :disabled="type === 'view'">
            <el-radio :label="null">不限</el-radio>
            <el-radio v-for="item in sexList" :key="item.value" :label="item.value">{{ item.label }}</el-radio>
          </el-radio-group>
        </el-form-item>

        <div class="form-actions" v-if="type !== 'view'">
          <el-button type="primary" size="large" @click="handleSubmit">
            {{ type === "create" ? "发布职位" : "修改职位" }}
          </el-button>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import {
  createPosition,
  positionDetail,
  updatePosition,
  getPostCateList,
} from "@/api/position";
import { getSimpleListAPI } from "@/api/user";
import { ElMessage } from "element-plus";
import { useRouter, useRoute } from "vue-router";
import dayjs from "dayjs";

const router = useRouter();
const formRef = ref(null);
const jobCateList = ref([]);
const secondCateList = ref([]);
const salaryUnitList = ref([]);
const salarySettlementWayList = ref([]);
const sexList = ref([]);


const formData = reactive({
  cate: "",
  secondCateId: null,
  name: "",
  postDesc: "",
  postRequire: "",
  salaryFace: false,
  salaryMin: null,
  salaryMax: null,
  salaryUnit: "元/月",
  salarySettlementWay: "",
  ageMin: null,
  ageMax: null,
  sex: null,
});

const rules = {
  cate: [
    { required: true, message: "请选择职位类型", trigger: "change" },
  ],
  secondCateId: [
    { required: true, message: "请选择二级分类", trigger: "change" },
  ],
  name: [{ required: true, message: "请输入职位名称", trigger: "blur" }],
  postDesc: [{ required: true, message: "请输入职位描述", trigger: "blur" }],
  postRequire: [
    { required: true, message: "请输入职位要求", trigger: "blur" },
  ],
  salarySettlementWay: [
    { required: true, message: "请选择结薪方式", trigger: "change" },
  ],
  salaryMin: [
    {
      validator: (rule, value, callback) => {
        if (!formData.salaryFace && !value) {
          callback(new Error("请输入最小薪资"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    },
  ],
  salaryMax: [
    {
      validator: (rule, value, callback) => {
        if (!formData.salaryFace && !value) {
          callback(new Error("请输入最大薪资"));
        } else if (!formData.salaryFace && formData.salaryMin && value && formData.salaryMin > value) {
          callback(new Error("最小薪资不能大于最大薪资"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    },
  ],
  ageMax: [
    {
      validator: (rule, value, callback) => {
        if (formData.ageMin && value && formData.ageMin > value) {
          callback(new Error("最小年龄不能大于最大年龄"));
        } else {
          callback();
        }
      },
      trigger: "blur"
    },
  ],
};

const id = useRoute().query.id;
const type = useRoute().query.type;

// 存储所有二级分类数据
const allSecondCateData = ref([]);

// 监听一级分类变化，过滤二级分类
watch(() => formData.cate, (newCate) => {
  if (newCate) {
    filterSecondCateList(newCate);
  } else {
    secondCateList.value = [];
    formData.secondCateId = null;
  }
});

// 获取二级分类列表
async function getSecondCateList() {
  try {
    const res = await getPostCateList();
    if (res.code === 200) {
      allSecondCateData.value = res.data;
      // 如果已经选择了一级分类，过滤二级分类
      if (formData.cate) {
        filterSecondCateList(formData.cate);
      }
    }
  } catch (error) {
    console.error("获取二级分类失败:", error);
  }
}

// 根据一级分类过滤二级分类
function filterSecondCateList(cate) {
  const cateGroup = allSecondCateData.value.find(item => item.name === cate);
  if (cateGroup && cateGroup.children) {
    // 将children数组转换为下拉选项格式
    secondCateList.value = cateGroup.children.map(child => ({
      label: child.name,
      value: child.id
    }));

    // 如果当前选中的二级分类不在新列表中，清空选择
    if (formData.secondCateId) {
      const exists = secondCateList.value.find(item => item.value === formData.secondCateId);
      if (!exists) {
        formData.secondCateId = null;
      }
    }
  } else {
    secondCateList.value = [];
    formData.secondCateId = null;
  }
}

// 获取字典数据
async function getDictData() {
  try {
    // 获取职位分类字典
    const jobCateResult = await getSimpleListAPI({ type: 'job_cate' });
    if (jobCateResult.code === 200) {
      jobCateList.value = jobCateResult.data;
      if (jobCateList.value.length > 0 && !formData.cate) {
        formData.cate = jobCateList.value[0].value;
      }
    }

    // 获取二级分类数据
    await getSecondCateList();

    // 获取薪资单位字典
    const salaryUnitResult = await getSimpleListAPI({ type: 'salary_unit' });
    if (salaryUnitResult.code === 200) {
      salaryUnitList.value = salaryUnitResult.data;
    }

    // 获取结薪方式字典
    const salarySettlementWayResult = await getSimpleListAPI({ type: 'salary_settlement_way' });
    if (salarySettlementWayResult.code === 200) {
      salarySettlementWayList.value = salarySettlementWayResult.data;
      // 只在新建模式下设置默认值
      if (salarySettlementWayList.value.length > 0 && !formData.salarySettlementWay && !id) {
        formData.salarySettlementWay = salarySettlementWayList.value[0].value;
      }
    }

    // 获取性别字典
    const sexResult = await getSimpleListAPI({ type: 'system_user_sex' });
    if (sexResult.code === 200) {
      sexList.value = sexResult.data;
    }
  } catch (error) {
    console.error("获取字典数据失败:", error);
  }
}
async function getPositionDetail() {
  let res = await positionDetail({ postId: id });

  if (res.code === 200) {
    const data = res.data;
    
    // 基本信息
    formData.cate = data.cate || "";
    formData.secondCateId = data.secondCateId || null;
    formData.name = data.name || "";
    formData.postDesc = data.postDesc || "";
    formData.postRequire = data.postRequire || "";
    
    // 薪资信息
    formData.salaryFace = data.salaryFace || false;
    formData.salaryMin = data.salaryMin || null;
    formData.salaryMax = data.salaryMax || null;
    formData.salaryUnit = data.salaryUnit || "元/月";
    // 结薪方式：转为字符串类型以匹配字典数据
    formData.salarySettlementWay = data.settlementWay !== null && data.settlementWay !== undefined 
      ? String(data.settlementWay) 
      : "";
    
    // 年龄和性别要求
    formData.ageMin = data.ageMin || null;
    formData.ageMax = data.ageMax || null;
    // 性别：转为字符串类型以匹配字典数据
    formData.sex = data.sex !== null && data.sex !== undefined 
      ? String(data.sex) 
      : null;
  }
}


// 日期快捷选项
const dateShortcuts = [
  {
    text: "最近一周",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      return [start, end];
    },
  },
  {
    text: "最近一个月",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
      return [start, end];
    },
  },
  {
    text: "最近三个月",
    value: () => {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
      return [start, end];
    },
  },
];

// 解析薪资信息
function parseSalary(salary) {
  const result = {
    type: "fixed",
    fixed: null,
    min: null,
    max: null,
    unit: "天",
  };

  if (!salary) return result;

  const [amount, unit] = salary.split("/");
  result.unit = unit || "天";

  if (amount.includes("-")) {
    result.type = "range";
    const [min, max] = amount.split("-");
    result.min = Number(min);
    result.max = Number(max.replace(/[^0-9]/g, ""));
  } else {
    result.type = "fixed";
    result.fixed = Number(amount.replace(/[^0-9]/g, ""));
  }

  return result;
}

// 解析工作日期
function parseWorkDate(workDate) {
  const result = {
    type: "long",
    dates: [],
  };

  if (!workDate) return result;

  if (workDate.includes("至")) {
    result.type = "short";
    result.dates = workDate.split("至").map((date) => new Date(date.trim()));
  } else {
    result.type = "long";
    result.dates = workDate.split(",").map((item) => item.trim());
  }

  return result;
}

// 解析工作时间
function parseWorkTime(workTime) {
  const result = {
    type: "any",
    times: null,
  };

  if (!workTime || workTime === "不限") return result;

  if (workTime.includes("-")) {
    result.type = "custom";
    result.times = workTime.split("-");
  }

  return result;
}

const handleSubmit = async () => {
  if (!formRef.value) return;
  await formRef.value.validate((valid) => {
    if (valid) {
      const params = {
        name: formData.name,
        cate: formData.cate,
        secondCateId: formData.secondCateId,
        postDesc: formData.postDesc,
        postRequire: formData.postRequire,
        salaryFace: formData.salaryFace,
        // 结薪方式：转为数字类型提交给后端
        salarySettlementWay: formData.salarySettlementWay ? Number(formData.salarySettlementWay) : null,
      };

      // 如果不是面议，添加薪资信息
      if (!formData.salaryFace) {
        params.salaryMin = formData.salaryMin;
        params.salaryMax = formData.salaryMax;
        params.salaryUnit = formData.salaryUnit;
      }

      // 添加年龄要求（不填则不传）
      if (formData.ageMin) {
        params.ageMin = formData.ageMin;
      }
      if (formData.ageMax) {
        params.ageMax = formData.ageMax;
      }

      // 添加性别要求（不限则不传），转为数字类型提交给后端
      if (formData.sex !== null && formData.sex !== undefined) {
        params.sex = Number(formData.sex);
      }

      if (id) {
        params.id = id;
        updatePosition(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.message || "修改成功");
            router.back();
          }
        });
      } else {
        createPosition(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.message || "创建成功");
            router.back();
          }
        });
      }
    }
  });
};

onMounted(async () => {
  await getDictData();
  if (id) {
    getPositionDetail();
  }
});
</script>


<style lang="scss" scoped>
.position-detail-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: 100vh;

  .detail-card {
    max-width: 1200px;
    margin: 0 auto;
    border-radius: 8px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: #303133;
      }
    }
  }

  .position-form {
    .form-section {
      margin-bottom: 32px;

      .section-title {
        margin-bottom: 24px;

        .el-divider {
          margin: 0;

          :deep(.el-divider__text) {
            font-size: 16px;
            font-weight: 600;
            color: #303133;
          }

          .subtitle {
            font-size: 14px;
            color: #909399;
            margin-left: 8px;
          }
        }
      }
    }

    .salary-range {
      display: flex;
      align-items: center;
      gap: 8px;

      .salary-input {
        width: 180px;
      }

      .range-separator {
        color: #909399;
      }
    }

    .age-range {
      display: flex;
      align-items: center;
      gap: 8px;

      .age-input {
        width: 220px;
      }

      .range-separator {
        color: #909399;
      }
    }

    .form-tip {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
    }

    .rich-text-view {
      width: 100%;
      padding: 10px;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      min-height: 100px;
      line-height: 1.8;

      &.is-disabled {
        background-color: #f5f7fa;
        color: #a8abb2;
        cursor: not-allowed;
      }
    }

    .form-actions {
      display: flex;
      justify-content: center;
      margin-top: 48px;
      padding-top: 24px;
      border-top: 1px solid #ebeef5;

      .el-button {
        min-width: 200px;
      }
    }
  }
}

.mt-2 {
  margin-top: 8px;
}

.mr-4 {
  margin-right: 16px;
}
</style>
