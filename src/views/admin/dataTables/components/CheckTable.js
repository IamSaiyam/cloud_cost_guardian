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
} from '@chakra-ui/react';
import * as React from 'react';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import Card from 'components/card/Card';
import Menu from 'components/menu/MainMenu';
import { FaSlack } from 'react-icons/fa';

const columnHelper = createColumnHelper();

export default function ClusterOptimizationTable() {
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const bgSavings = useColorModeValue('green.50', 'green.900');

  // 🔹 Sample made-up data
  const tableData = [
    {
      clusterName: 'compute-cluster-east-1',
      currentConfig: 'n2-standard-16 (64 GB RAM)',
      suggestedConfig: 'n2-standard-8 (32 GB RAM)',
      potentialSavings: 425,
      status: 'Pending',
    },
    {
      clusterName: 'ml-training-cluster',
      currentConfig: 'a2-highgpu-4g (48 GB VRAM)',
      suggestedConfig: 'a2-highgpu-2g (24 GB VRAM)',
      potentialSavings: 890,
      status: 'Slack Sent',
    },
    {
      clusterName: 'batch-analytics-cluster',
      currentConfig: 'e2-standard-8 (32 GB RAM)',
      suggestedConfig: 'e2-standard-4 (16 GB RAM)',
      potentialSavings: 210,
      status: 'Optimized',
    },
    {
      clusterName: 'data-ingestion-cluster',
      currentConfig: 'n1-standard-8 (30 GB RAM)',
      suggestedConfig: 'n1-standard-4 (15 GB RAM)',
      potentialSavings: 180,
      status: 'Pending',
    },
    {
      clusterName: 'api-prod-cluster',
      currentConfig: 'n2-highmem-8 (64 GB RAM)',
      suggestedConfig: 'n2-highmem-4 (32 GB RAM)',
      potentialSavings: 310,
      status: 'Pending',
    },
  ];

  const columns = [
    columnHelper.accessor('clusterName', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          CLUSTER
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm" fontWeight="700">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('currentConfig', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          CURRENT CONFIG
        </Text>
      ),
      cell: (info) => (
        <Text color={textColor} fontSize="sm">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('suggestedConfig', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          SUGGESTED CONFIG
        </Text>
      ),
      cell: (info) => (
        <Text color="blue.500" fontSize="sm" fontWeight="600">
          {info.getValue()}
        </Text>
      ),
    }),
    columnHelper.accessor('potentialSavings', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          POTENTIAL SAVINGS
        </Text>
      ),
      cell: (info) => (
        <Badge colorScheme="green" bg={bgSavings} fontSize="sm" px="2">
          ${info.getValue().toLocaleString()} / mo
        </Badge>
      ),
    }),
    columnHelper.accessor('status', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          STATUS
        </Text>
      ),
      cell: (info) => {
        const value = info.getValue();
        const color =
          value === 'Pending'
            ? 'orange'
            : value === 'Slack Sent'
            ? 'blue'
            : value === 'Optimized'
            ? 'green'
            : 'gray';
        return (
          <Badge colorScheme={color} fontSize="xs" px="2">
            {value}
          </Badge>
        );
      },
    }),
    columnHelper.accessor('action', {
      header: () => (
        <Text fontSize={{ sm: '10px', lg: '12px' }} color="gray.400">
          ACTION
        </Text>
      ),
      cell: (info) => (
        <Button
          leftIcon={<FaSlack />}
          size="xs"
          colorScheme="blue"
          variant="solid"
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
    <Card flexDirection="column" w="100%" h="auto" px="0px" overflowX="auto">
      <Flex px="25px" mb="8px" justifyContent="space-between" align="center">
        <Text color={textColor} fontSize="22px" fontWeight="700">
          Cluster Optimization Report
        </Text>
        <Menu />
      </Flex>

      <Box w="100%" maxH="360px" overflowY="auto" px="20px">
        <Table variant="simple" color="gray.500" mb="24px" mt="12px">
          <Thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <Tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <Th
                    key={header.id}
                    colSpan={header.colSpan}
                    borderColor={borderColor}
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
              <Tr key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <Td
                    key={cell.id}
                    fontSize="sm"
                    borderColor="transparent"
                    minW={{ sm: '150px', md: '200px', lg: 'auto' }}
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
