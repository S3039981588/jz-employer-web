<template>
  <div class="top-charts">
    <div class="chart-card" @click="handleToPath('resume')">
      <div class="card-content">
        <div class="title-section">
          <span>昨日报名</span>
          <el-icon>
            <ArrowRightBold />
          </el-icon>
        </div>
        <div class="value-section">{{ statusCounts.recent_applications }}</div>
      </div>
      <el-image class="character-img" :src="femaleCharImg" fit="contain" />
    </div>

    <div class="chart-card" @click="handleToPath('resume')">
      <div class="card-content">
        <div class="title-section">
          <span>过去1小时报名</span>
          <el-icon>
            <ArrowRightBold />
          </el-icon>
        </div>
        <div class="value-section">{{ statusCounts.recent_applications_one_hour }}</div>
      </div>
      <el-image class="character-img" :src="maleCharImg" fit="contain" />
    </div>


    <div class="chart-card-full" @click="handleToPath('points')">
      <div class="card-content-full">
        <div class="title-section">
          <span>更多数据</span>
          <el-icon>
            <ArrowRightBold />
          </el-icon>
        </div>


        <el-tooltip content="点数与人民币比例 10:1" placement="top">
          <el-icon class="info-icon">
            <InfoFilled />
          </el-icon>
        </el-tooltip>
      </div>

      <div class="data-details">
        <div class="detail-item">
          <el-image class="detail-icon" :src="pointsIcon" fit="contain" />
          <div class="detail-text-content">
            <span class="label">点剩余点数</span>
            <span class="value">{{ statusCounts.available_points }}</span>
          </div>
        </div>
        <div class="detail-item">
          <el-image class="detail-icon" :src="dailyCostIcon" fit="contain" />
          <div class="detail-text-content">
            <span class="label">您当日消费</span>
            <span class="value">{{ statusCounts.today_used_points }}</span>
          </div>
        </div>
        <div class="detail-item">
          <el-image class="detail-icon" :src="totalCostIcon" fit="contain" />
          <div class="detail-text-content">
            <span class="label">您累计消费</span>
            <span class="value">{{ statusCounts.total_used_points }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getHomeStatus } from "@/api/home";
import { ArrowRightBold, InfoFilled } from "@element-plus/icons-vue";
import { ref } from "vue";
import { useRouter } from "vue-router";

import femaleCharImg from '@/assets/image/home/femaleChar.png';
import maleCharImg from '@/assets/image/home/maleChar.png';
import pointsIcon from '@/assets/image/home/pointsIcon.png';
import dailyCostIcon from '@/assets/image/home/dailyCostIcon.png';
import totalCostIcon from '@/assets/image/home/totalCostIcon.png';

const router = useRouter();

const handleToPath = (path) => {
  router.push(`/${path}`);
};

const statusCounts = ref({
  recent_applications: 0,
  recent_applications_one_hour: 0,
  available_points: 0,
  today_used_points: 0,
  total_used_points: 0,
  hourly_applications: 0,
  daily_applications: 0,
  total_applications: 0,
  one_hour_applications_count: 0,
});

getHomeStatus().then(e => {
  if (e && e.data) { // Add a check for e and e.data
    Object.assign(statusCounts.value, e.data);
  }
});
</script>

<style lang="scss" scoped>
.top-charts {
  display: flex;
  width: 100%;
}

.chart-card {
  height: 104px;
  width: 25%;
  padding: 20px 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: linear-gradient(154deg, #F0FFF5 0%, #FFFFFF 100%);
  box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.08);
  border-radius: 5px;
  position: relative;
  margin-right: 20px;
  cursor: pointer;


  .card-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 8px;
    z-index: 1;
  }

  .character-img {
    position: absolute;
    width: 77px;
    height: 121px;
    bottom: 0;
    right: 18px;
  }

  .title-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
    font-size: 15px;
    color: #534F59;
    gap: 10px;

    .info-icon {
      font-size: 12px;
      color: #909399;
      cursor: help;
      transition: color 0.2s;

      &:hover {
        color: #409EFF;
      }
    }

    .el-icon {
      color: #534F59; // Arrow icon color
      font-size: 12px;
      margin-left: 15px;

    }
  }

  .value-section {
    font-size: 17px; // Large value text
    color: #534F59; // Darker value color
    font-weight: 500;
    margin-top: 20px;
  }
}


.chart-card-full {
  height: 104px;
  width: 50%;
  padding: 20px 15px;
  background: linear-gradient(154deg, #F0FFF5 0%, #FFFFFF 100%);
  box-shadow: 0px 3px 6px 1px rgba(0, 0, 0, 0.08);
  border-radius: 5px;
  position: relative;
  cursor: pointer;


  .card-content-full {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }

  .title-section {
    cursor: pointer;
    font-weight: 500;
    font-size: 15px;
    color: #534F59;
    display: flex;
    align-items: center;
    gap: 10px;

    .info-icon {
      font-size: 12px;
      color: #909399;
      cursor: help;
      transition: color 0.2s;

      &:hover {
        color: #409EFF;
      }
    }

    .el-icon {
      color: #534F59; // Arrow icon color
      font-size: 12px;
      margin-left: 15px;

    }
  }


  .data-details {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    font-weight: 500;
    font-size: 12px;
    color: #79767E;

    .detail-item {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .detail-icon {
        width: 28px;
        height: 28px;
      }

      .detail-text-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        margin-left: 10px;

        .value {
          font-size: 16px;
          color: #534F59;
          font-weight: 500;
        }
      }
    }
  }
}
</style>
