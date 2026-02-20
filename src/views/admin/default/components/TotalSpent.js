// Chakra imports
import {
  Box,
  Flex,
  Text,
  useColorModeValue,
  useColorMode,
} from "@chakra-ui/react";
import Card from "components/card/Card.js";
import LineChart from "components/charts/LineChart";
import React, { useMemo, useState } from "react";

// ===================== CHART OPTIONS (factory) =====================
const chartOptionsTotalSpent = (labels, isLightMode) => ({
  chart: {
    type: "line",
    height: 500,
    toolbar: { show: false },
    zoom: { enabled: false },
    background: "transparent",
  },
  stroke: {
    curve: "smooth",
    width: 3,
    colors: ["#0066FF", "#22C55E"],
  },
  markers: { size: 0 },
  legend: {
    show: true,
    position: "top",
    horizontalAlign: "right",
    labels: { colors: isLightMode ? "#4B5563" : "#CBD5E0" },
  },
  grid: {
    borderColor: isLightMode ? "#E5E7EB" : "rgba(255,255,255,0.1)",
    strokeDashArray: 4,
  },
  xaxis: {
    categories: labels,
    labels: {
      rotate: -45,
      style: {
        colors: isLightMode ? "#6B7280" : "#CBD5E0",
        fontSize: "12px",
      },
    },
  },
  yaxis: {
    labels: {
      style: { colors: isLightMode ? "#6B7280" : "#CBD5E0", fontSize: "12px" },
      formatter: (val) => `$${(val / 1000).toFixed(0)}K`,
    },
  },
  fill: { type: "solid", opacity: 1 },
  tooltip: {
    theme: isLightMode ? "light" : "dark",
    y: { formatter: (val) => `$${Number(val).toLocaleString()}` },
  },
});

// ===================== COMPONENT =====================
export default function TotalSpent(props) {
  const { labels = [], actual = [], optimized = [], ...rest } = props;


  const { colorMode } = useColorMode();
  const isLightMode = colorMode === "light";

  const chartKey = useMemo(
    () => `${labels.length}-${labels[0]}-${labels[labels.length - 1]}`,
    [labels]
  );

  // Memoize chart series so references are stable between renders
  const chartSeries = useMemo(
    () => [
      { name: "Actual Cloud Cost", data: [...actual] },
      { name: "Optimized Cost (Post Savings)", data: [...optimized] },
    ],
    [actual, optimized]
  );

  const chartOptions = useMemo(
    () => chartOptionsTotalSpent([...labels], isLightMode),
    [labels, isLightMode]
  );




  return (
    <Card
      justifyContent="flex-start"
      align="center"
      direction="column"
      w="100%"
      mb="0px"
      overflow="hidden"
      {...rest}
    >
      {/* ===== HEADER + TOGGLE ===== */}
      <Flex
        w="100%"
        justify="space-between"
        align="center"
        px="20px"
        mt="10px"
        mb="10px"
      >
      </Flex>

      {/* ===== CHART ===== */}
      <Box flex="1" w="100%" minH="420px" mt="5px" pb="36px" px="12px">
        {actual.length > 0 && optimized.length > 0 ? (
          <LineChart
            key={chartKey}
            chartData={chartSeries}
            chartOptions={chartOptions}
            height="420px"
          />
        ) : (
          <Text textAlign="center" color="gray.500">
            No data available
          </Text>
        )}
      </Box>
    </Card>
  );
}
