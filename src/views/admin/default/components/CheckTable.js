/* eslint-disable */
import {
  Flex,
  Box,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  Button,
  useColorModeValue,
  Badge,
} from "@chakra-ui/react";
import * as React from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import Card from "components/card/Card";
import Menu from "components/menu/MainMenu";
import { FaSlack } from "react-icons/fa";

const columnHelper = createColumnHelper();

export default function ClusterOptimizationTable() {
  const textColor = useColorModeValue("secondaryGray.900", "white");
  const borderColor = useColorModeValue("gray.200", "whiteAlpha.100");

  // 🔹 Table data aligned to the potential savings logic in UserReports
  const tableData = [
    {
      clusterName: "compute-cluster-east-1",
      currentConfig: "n2-standard-16 (64 GB RAM)",
      suggestedConfig: "n2-standard-8 (32 GB RAM)",
      potentialSavings: 21475,
      status: "Pending",
    },
    {
      clusterName: "ml-training-cluster",
      currentConfig: "a2-highgpu-4g (48 GB VRAM)",
      suggestedConfig: "a2-highgpu-2g (24 GB VRAM)",
      potentialSavings: 130,
      status: "Slack Sent",
    },
    {
      clusterName: "batch-analytics-cluster",
      currentConfig: "e2-standard-8 (32 GB RAM)",
      suggestedConfig: "e2-standard-4 (16 GB RAM)",
      potentialSavings: 7250,
      status: "Optimized",
    },
    {
      clusterName: "data-ingestion-cluster",
      currentConfig: "n1-standard-8 (30 GB RAM)",
      suggestedConfig: "n1-standard-4 (15 GB RAM)",
      potentialSavings: 14510,
      status: "Pending",
    },
    {
      clusterName: "api-prod-cluster",
      currentConfig: "n2-highmem-8 (64 GB RAM)",
      suggestedConfig: "n2-highmem-4 (32 GB RAM)",
      potentialSavings: 22320,
      status: "Pending",
    },
  ];

  // 🔹 Dynamic color and gradient for savings badge based on value
  const getSavingsBadge = (value) => {
    if (value > 500) {
      return {
        color: "green.600",
        bg: useColorModeValue("green.100", "green.800"),
        gradient: "linear-gradient(90deg, #11998e 0%, #38ef7d 100%)",
      };
    } else if (value >= 200) {
      return {
        color: "orange.600",
        bg: useColorModeValue("orange.100", "orange.700"),
        gradient: "linear-gradient(90deg, #FF8E53 0%, #FE6B8B 100%)",
      };
    } else {
      return {
        color: "red.600",
        bg: useColorModeValue("red.100", "red.700"),
        gradient: "linear-gradient(90deg, #FF6B6B 0%, #FF8E53 100%)",
      };
    }
  };

  const columns = [
    columnHelper.accessor("clusterName", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          CLUSTER
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor("currentConfig", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          CURRENT CONFIG
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor("suggestedConfig", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          AI SUGGESTED CONFIG
        </Text>
      ),
      cell: (info) => (
        <Text color="blue.500" fontSize="sm" fontWeight="600">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor("potentialSavings", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          POTENTIAL SAVINGS
        </Text>
      ),
      cell: (info) => {
        const val = info.getValue();
        const { gradient, color } = getSavingsBadge(val);
        return (
          <Badge
            px="3"
            py="1"
            borderRadius="8px"
            fontSize="sm"
            fontWeight="600"
            bgGradient={gradient}
            color="white"
          >
            ${val.toLocaleString()} / mo
          </Badge>
        );
      },
    }),
    columnHelper.accessor("status", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          STATUS
        </Text>
      ),
      cell: (info) => {
        const value = info.getValue();
        const color =
          value === "Pending"
            ? "orange"
            : value === "Slack Sent"
            ? "blue"
            : value === "Optimized"
            ? "green"
            : "gray";
        return (
          <Badge
            colorScheme={color}
            fontSize="xs"
            borderRadius="8px"
            px="2"
            py="1"
            textTransform="capitalize"
          >
            {value}
          </Badge>
        );
      },
    }),
    columnHelper.accessor("action", {
      header: () => (
        <Text fontSize={{ sm: "10px", lg: "12px" }} color="gray.400">
          ACTION
        </Text>
      ),
      cell: (info) => (
        <Button
          leftIcon={<FaSlack />}
          size="xs"
          colorScheme="blue"
          variant="solid"
          borderRadius="8px"
          onClick={() => {
            alert(
              `Slack notification sent to owner of ${info.row.original.clusterName}`
            );
          }}
        >
          Notify
        </Button>
      ),
    }),
  ];

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Card
      flexDirection="column"
      w="100%"
      h="auto"
      px="0px"
      overflowX="auto"
      boxShadow="0 4px 12px rgba(0, 0, 0, 0.05)"
      borderRadius="20px"
    >
      <Flex
        px="25px"
        mb="8px"
        justifyContent="space-between"
        align="center"
        borderBottom="1px solid"
        borderColor={borderColor}
        pb="10px"
      >
        <Text color={textColor} fontSize="22px" fontWeight="700">
          Cluster Optimization Report
        </Text>
        <Menu />
      </Flex>

      <Box w="100%" maxH="380px" overflowY="auto" px="20px">
        <Table variant="simple" color="gray.500" mb="24px" mt="12px">
          <Thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <Tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <Th
                    key={header.id}
                    colSpan={header.colSpan}
                    borderColor={borderColor}
                    fontSize="sm"
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext()
                    )}
                  </Th>
                ))}
              </Tr>
            ))}
          </Thead>
          <Tbody>
            {table.getRowModel().rows.map((row) => (
              <Tr key={row.id} _hover={{ bg: useColorModeValue("gray.50", "gray.700") }}>
                {row.getVisibleCells().map((cell) => (
                  <Td
                    key={cell.id}
                    fontSize="sm"
                    borderColor="transparent"
                    minW={{ sm: "150px", md: "200px", lg: "auto" }}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </Td>
                ))}
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Box>
    </Card>
  );
}
