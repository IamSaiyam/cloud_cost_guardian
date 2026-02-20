// Chakra imports
import {
  Box,
  Button,
  Flex,
  Icon,
  Text,
  useColorModeValue,
  Badge,
} from "@chakra-ui/react";
import Card from "components/card/Card.js";
// Custom components
import BarChart from "components/charts/BarChart";
import React from "react";
import {
  barChartDataConsumption,
  barChartOptionsConsumption,
} from "variables/charts";
import { MdShowChart, MdBarChart } from "react-icons/md";
import { RiArrowUpSFill, RiArrowDownSFill } from "react-icons/ri";
import { IoWarningOutline, IoCheckmarkCircle } from "react-icons/io5";

export default function ResourceUtilization(props) {
  const { ...rest } = props;

  // Chakra Color Mode
  const textColor = useColorModeValue("secondaryGray.900", "white");
  const iconColor = useColorModeValue("brand.500", "white");
  const bgButton = useColorModeValue("secondaryGray.300", "whiteAlpha.100");
  const bgHover = useColorModeValue(
    { bg: "secondaryGray.400" },
    { bg: "whiteAlpha.50" }
  );
  const bgFocus = useColorModeValue(
    { bg: "secondaryGray.300" },
    { bg: "whiteAlpha.100" }
  );

  // Mock data (you can replace with dynamic values)
  const utilizationDrop = false; // true => performance drop (red), false => stable (green)
  const trendColor = utilizationDrop ? "red.500" : "green.500";
  const trendIcon = utilizationDrop ? RiArrowDownSFill : RiArrowUpSFill;
  const trendText = utilizationDrop
    ? "Utilization Drop Detected"
    : "Healthy Resource Usage";
  const efficiency = utilizationDrop ? "76%" : "89%";

  return (
    <Card align="center" direction="column" w="100%" {...rest}>
      <Flex align="center" w="100%" px="15px" py="10px">
        <Text
          me="auto"
          color={textColor}
          fontSize="xl"
          fontWeight="700"
          lineHeight="100%"
        >
          Resource Utilization Overview
        </Text>
        <Button
          align="center"
          justifyContent="center"
          bg={bgButton}
          _hover={bgHover}
          _focus={bgFocus}
          _active={bgFocus}
          w="37px"
          h="37px"
          lineHeight="100%"
          borderRadius="10px"
          {...rest}
        >
          <Icon as={MdShowChart} color={iconColor} w="24px" h="24px" />
        </Button>
      </Flex>

      <Flex align="center" justify="space-between" w="100%" px="15px" mt="5px">
        <Flex align="center">
          <Icon as={trendIcon} color={trendColor} w="20px" h="20px" me="2px" />
          <Text color={trendColor} fontSize="sm" fontWeight="600">
            {utilizationDrop ? "-5.3%" : "+3.8%"} efficiency
          </Text>
        </Flex>
        <Badge
          colorScheme={utilizationDrop ? "red" : "green"}
          borderRadius="full"
          px="2"
          py="1"
          fontSize="xs"
        >
          {trendText}
        </Badge>
      </Flex>

      <Box h="240px" mt="20px">
        <BarChart
          chartData={barChartDataConsumption}
          chartOptions={barChartOptionsConsumption}
        />
      </Box>

      <Flex align="center" justify="space-between" w="100%" px="15px" mt="15px">
        <Flex align="center">
          <Icon
            as={utilizationDrop ? IoWarningOutline : IoCheckmarkCircle}
            color={trendColor}
            me="4px"
          />
          <Text color={trendColor} fontSize="md" fontWeight="700">
            {trendText}
          </Text>
        </Flex>
        <Text color={textColor} fontSize="md" fontWeight="600">
          Current Efficiency: <span style={{ color: "#04BEFE" }}>{efficiency}</span>
        </Text>
      </Flex>
    </Card>
  );
}
