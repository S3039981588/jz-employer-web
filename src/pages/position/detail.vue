<template>
  <div class="position-detail-container">
    <el-card class="detail-card">
      <template #header>
        <div class="card-header">
          <h2>发布职位</h2>
        </div>
      </template>

      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px" class="position-form">
        <el-form-item label="职位类型" prop="unlimited_location">
          <el-radio-group v-model="formData.unlimited_location">
            <el-radio :value="true">线上岗位</el-radio>
            <el-radio :value="false">线下岗位</el-radio>
          </el-radio-group>
        </el-form-item>


        <el-form-item label="职位名称" prop="title">
          <el-input :disabled="type === 'view'" v-model="formData.title" placeholder="请输入职位名称" maxlength="20" />
        </el-form-item>

        <el-form-item label="职位描述" prop="job_details">
          <el-input :disabled="type === 'view'" v-model="formData.job_details" type="textarea" :rows="6"
            placeholder="请详细描述职位的责任和工作内容" maxlength="1000" />
        </el-form-item>

        <el-form-item label="职位要求" prop="requirements">
          <el-input :disabled="type === 'view'" v-model="formData.requirements" type="textarea" :rows="6"
            placeholder="请描述应聘人员的要求" maxlength="500" />
        </el-form-item>

        <el-form-item label="薪资类型" prop="salaryType">
          <el-radio-group v-model="formData.salaryType" :disabled="type === 'view'">
            <el-radio value="fixed">固定薪资</el-radio>
            <el-radio value="range">范围薪资</el-radio>
          </el-radio-group>
        </el-form-item>

        <template v-if="formData.salaryType === 'fixed'">
          <el-form-item label="薪资" prop="salary">
            <div class="salary-range">
              <el-input-number :disabled="type === 'view'" v-model="formData.salary" :min="1" :precision="0"
                placeholder="请输入数值" class="salary-input">
              </el-input-number>
              <el-select v-model="formData.salaryUnit" style="width: 100px" :disabled="type === 'view'">
                <el-option label="小时" value="小时" />
                <el-option label="天" value="天" />
                <el-option label="周" value="周" />
                <el-option label="月" value="月" />
                <el-option label="次" value="次" />
              </el-select>
            </div>
          </el-form-item>
        </template>

        <template v-else>
          <el-form-item label="薪资范围" prop="salaryRange">
            <div class="salary-range">
              <el-input-number v-model="formData.salaryMin" :min="1" :precision="0" placeholder="最小值"
                class="salary-input" :disabled="type === 'view'" />
              <span class="range-separator">-</span>
              <el-input-number v-model="formData.salaryMax" :min="formData.salaryMin || 1" :precision="0"
                placeholder="最大值" class="salary-input" :disabled="type === 'view'" />
              <el-select v-model="formData.salaryUnit" style="width: 100px" :disabled="type === 'view'">
                <el-option label="小时" value="小时" />
                <el-option label="天" value="天" />
                <el-option label="周" value="周" />
                <el-option label="月" value="月" />
                <el-option label="次" value="次" />
              </el-select>
            </div>
          </el-form-item>
        </template>

        <!-- <el-form-item
          label="工作地点"
          prop="location"
          v-if="formData.unlimited_location === false"
        >
          <el-select
            v-model="formData.location"
            placeholder="请选择工作地点"
            style="width: 100%"
          >
          </el-select>
        </el-form-item> -->

        <el-form-item label="工作日期" prop="workDateType">
          <el-radio-group v-model="formData.workDateType" :disabled="type === 'view'">
            <el-radio value="long">长期兼职</el-radio>
            <el-radio value="short">短期兼职</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="formData.workDateType === 'long'" prop="workDate">
          <el-checkbox-group v-model="formData.workDate" :disabled="type === 'view'">
            <el-checkbox value="任意日期">任意日期</el-checkbox>
            <el-checkbox value="周末节假日">周末节假日</el-checkbox>
            <el-checkbox value="工作日">工作日</el-checkbox>
            <el-checkbox value="依据个人时间安排">依据个人时间安排</el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-form-item v-else prop="shortWorkDate">
          <div class="w-1/2">
            <el-date-picker v-model="formData.shortWorkDate" type="daterange" range-separator="至"
              start-placeholder="开始日期" end-placeholder="结束日期" :shortcuts="dateShortcuts" :disabled="type === 'view'" />
          </div>
        </el-form-item>

        <el-form-item label="工作时段" prop="workTime">
          <el-radio-group v-model="formData.workTime" :disabled="type === 'view'">
            <el-radio value="any">不限</el-radio>
            <el-radio value="custom">自定义</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="formData.workTime === 'custom'" prop="workTimeRange" :disabled="type === 'view'">
          <div class="w-1/2">
            <el-time-picker is-range v-model="formData.workTimeRange" range-separator="至" start-placeholder="开始时间"
              end-placeholder="结束时间" placeholder="选择时间范围" value-format="HH:mm:ss" :disabled="type === 'view'">
            </el-time-picker>
          </div>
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
} from "@/api/position";
import { ElMessage } from "element-plus";
import { useRouter, useRoute } from "vue-router";
import dayjs from "dayjs";

const router = useRouter();
const formRef = ref(null);
const formData = reactive({
  unlimited_location: true,
  title: "",
  job_details: "",
  requirements: "",
  salaryType: "fixed",
  salary: null,
  salaryMin: null,
  salaryMax: null,
  salaryUnit: "天",
  salaryRange: "",
  location: "",
  workDateType: "long",
  workDate: [],
  shortWorkDate: null,
  workTime: "any",
  workTimeRange: null,
});

const rules = {
  unlimited_location: [
    { required: true, message: "请选择职位类型", trigger: "change" },
  ],
  title: [{ required: true, message: "请输入职位名称", trigger: "blur" }],
  job_details: [{ required: true, message: "请输入职位描述", trigger: "blur" }],
  requirements: [
    { required: true, message: "请输入职位要求", trigger: "blur" },
  ],
  salaryType: [
    { required: true, message: "请选择薪资类型", trigger: "change" },
  ],
  salary: [
    { required: true, message: "请输入薪资", trigger: "blur" },
    { type: "number", min: 1, message: "薪资必须大于0", trigger: "blur" },
  ],
  salaryRange: [
    { required: true, message: "请输入薪资范围", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (
          formData.salaryMin &&
          formData.salaryMax &&
          formData.salaryMin > formData.salaryMax
        ) {
          callback(new Error("最小薪资不能大于最大薪资"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  location: [{ required: true, message: "请选择工作地点", trigger: "change" }],
  workDateType: [
    { required: true, message: "请选择工作日期类型", trigger: "change" },
  ],
  workDate: [{ required: true, message: "请选择工作日期", trigger: "change" }],
  workTime: [{ required: true, message: "请选择工作时段", trigger: "change" }],
  workTimeRange: [
    { required: true, message: "请选择工作时段", trigger: "change" },
  ],
};

const job_id = useRoute().query.id;
const type = useRoute().query.type;

watch(
  () => [formData.salaryMin, formData.salaryMax],
  (newVal) => {
    if (newVal[0] && newVal[1]) {
      formData.salaryRange = newVal[0] + "-" + newVal[1];
    }
  }
);
async function getPositionDetail() {
  let res = await positionDetail({ job_id });

  if (res.code === 200) {
    const data = res.data;
    // 基本信息
    formData.unlimited_location = data.unlimited_location;
    formData.title = data.title;
    formData.job_details = data.job_details;
    formData.requirements = data.requirements;

    // 薪资信息
    const salaryInfo = parseSalary(data.salary);
    formData.salaryType = salaryInfo.type;
    formData.salary = salaryInfo.fixed;
    formData.salaryMin = salaryInfo.min;
    formData.salaryMax = salaryInfo.max;
    formData.salaryUnit = salaryInfo.unit;

    // 工作日期
    const workDateInfo = parseWorkDate(data.work_date);
    formData.workDateType = workDateInfo.type;
    if (workDateInfo.type === "long") {
      formData.workDate = workDateInfo.dates;
    } else {
      formData.shortWorkDate = workDateInfo.dates;
    }

    // 工作时间
    const workTimeInfo = parseWorkTime(data.work_time);

    formData.workTime = workTimeInfo.type;
    if (workTimeInfo.type === "custom") {
      formData.workTimeRange = workTimeInfo.times;
    }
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
      const salary =
        formData.salaryType === "fixed"
          ? `${formData.salary}/${formData.salaryUnit}`
          : `${formData.salaryMin}-${formData.salaryMax}/${formData.salaryUnit}`;

      const work_date =
        formData.workDateType === "long"
          ? formData.workDate.join(",")
          : formData.shortWorkDate
            .map((date) => dayjs(date).format("YYYY-MM-DD"))
            .join("至");

      const work_time =
        formData.workTime === "any"
          ? "不限"
          : formData.workTimeRange
            .map((date) => {
              return dayjs(date).format("HH:mm:ss");
            })
            .join("-");

      const params = {
        city: "",
        job_details: formData.job_details,
        job_title: formData.title,
        requirements: formData.requirements,
        salary,
        unlimited_location: formData.unlimited_location,
        work_date,
        work_time,
      };

      if (job_id) {
        params.job_id = job_id;
        updatePosition(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.message);
            router.back();
          }
        });
      } else {
        createPosition(params).then((res) => {
          if (res.code === 200) {
            ElMessage.success(res.message);
            router.back();
          }
        });
      }
    }
  });
};

onMounted(() => {
  if (job_id) {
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

    .form-tip {
      font-size: 12px;
      color: #909399;
      margin-top: 4px;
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
