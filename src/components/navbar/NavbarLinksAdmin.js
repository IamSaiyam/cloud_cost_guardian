// src/components/navbar/HeaderLinks.jsx
import React from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Button,
  Flex,
  Icon,
  Image,
  Link,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  useColorModeValue,
  useColorMode,
  Box,
} from '@chakra-ui/react';

// Custom Components
import { ItemContent } from 'components/menu/ItemContent';
import { SearchBar } from 'components/navbar/searchBar/SearchBar';
import { SidebarResponsive } from 'components/sidebar/Sidebar';

// Icons
import { MdNotificationsNone, MdInfoOutline, MdBarChart } from 'react-icons/md';
import { IoMdMoon, IoMdSunny } from 'react-icons/io';

// Routes (keeps sidebar consistent)
import routes from 'routes';


export default function HeaderLinks(props) {
  const { secondary } = props;
  const { colorMode, toggleColorMode } = useColorMode();

  // Theme tokens
  const navbarIcon = useColorModeValue('gray.600', 'white');
  const menuBg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const textAccent = useColorModeValue('brand.700', 'brand.400');
  const borderButton = useColorModeValue('secondaryGray.500', 'whiteAlpha.200');
  const shadow = useColorModeValue(
    '14px 17px 40px 4px rgba(112, 144, 176, 0.08)',
    '14px 17px 40px 4px rgba(112, 144, 176, 0.04)'
  );

  return (
    <Flex
      w={{ sm: '100%', md: 'auto' }}
      alignItems="center"
      flexDirection="row"
      bg={menuBg}
      flexWrap={secondary ? { base: 'wrap', md: 'nowrap' } : 'unset'}
      p="10px"
      borderRadius="30px"
      boxShadow={shadow}
    >
      {/* Search */}
      {/* <SearchBar
        mb={() => (secondary ? { base: '10px', md: 'unset' } : 'unset')}
        me="10px"
        borderRadius="30px"
      /> */}

      {/* Small Branding / Summary -- visible on md+ */}
      <Flex
        align="center"
        gap="12px"
        display={{ base: 'none', md: 'flex' }}
        ms="auto"
        me="8px"
        p="10px"
      >
        <Box textAlign="right" lineHeight="1">
          <Text fontSize="lg" fontWeight="700" color={textColor}>
            Cloud Cost Guardian
          </Text>
          <Text fontSize="xs" color="gray.500">
            by Teksystem Global Services
          </Text>
        </Box>
      </Flex>

      {/* Project / Spend quick widget (compact) */}
      <Flex
        align="center"
        borderRadius="20px"
        ms={{ base: 0, md: '12px' }}
        p="10px"
        bg={useColorModeValue('gray.50', 'whiteAlpha.30')}
        display={{ base: 'none', md: 'flex' }}
      >
        <Icon as={MdBarChart} w="18px" h="18px" color={navbarIcon} me="8px" />
        <Box textAlign="left">
          <Text fontSize="sm" fontWeight="700" color={textColor}>
            3 Projects
          </Text>
          <Text fontSize="xs" color="gray.500">
            $245,350 / mo
          </Text>
        </Box>
      </Flex>

      {/* Sidebar toggle (keeps behavior) */}
      <SidebarResponsive routes={routes} />

      {/* Notifications (cost/ops focused) */}
      <Menu>
        <MenuButton p="0px" aria-label="Notifications">
          <Icon
            mt="6px"
            as={MdNotificationsNone}
            color={navbarIcon}
            w="18px"
            h="18px"
            me="10px"
          />
        </MenuButton>

        <MenuList
          boxShadow={shadow}
          p="18px"
          borderRadius="16px"
          bg={menuBg}
          border="none"
          mt="18px"
          minW={{ base: 'unset', md: '420px' }}
        >
          <Flex w="100%" mb="14px" align="center">
            <Text fontSize="md" fontWeight="600" color={textColor}>
              Alerts
            </Text>
            <Text
              fontSize="sm"
              fontWeight="500"
              color={textAccent}
              ms="auto"
              cursor="pointer"
            >
              Mark all read
            </Text>
          </Flex>

          <Flex flexDirection="column" gap="8px">
            <MenuItem px="0" _hover={{ bg: 'none' }}>
              <ItemContent
                info="Cost spike detected — compute-cluster-east-1"
                time="2h ago"
                meta="$2,400 extra"
              />
            </MenuItem>

            <MenuItem px="0" _hover={{ bg: 'none' }}>
              <ItemContent
                info="Rightsizing suggestion applied — ml-training-cluster"
                time="1 day ago"
                meta="Saved $130"
              />
            </MenuItem>

            <MenuItem px="0" _hover={{ bg: 'none' }}>
              <ItemContent
                info="Anomaly: Unusual egress traffic — db-primary"
                time="3 days ago"
                meta="Investigate"
              />
            </MenuItem>
          </Flex>

          <Link href="#" mt="12px" display="block" textAlign="center">
            <Button size="sm" variant="ghost">
              View all alerts
            </Button>
          </Link>
        </MenuList>
      </Menu>

      {/* Info / Documentation */}
      <Menu>
        <MenuButton p="0px">
          <Icon
            mt="6px"
            as={MdInfoOutline}
            color={navbarIcon}
            w="18px"
            h="18px"
            me="10px"
          />
        </MenuButton>

        <MenuList
          boxShadow={shadow}
          p="14px"
          borderRadius="12px"
          bg={menuBg}
          border="none"
          mt="18px"
          minW={{ base: 'unset', md: '300px' }}
        >
          <Flex flexDirection="column" gap="8px">
            <Link href="https://docs.teksystem.com/cloud-cost-guardian" isExternal>
              <Button w="100%" h="44px" mb="6px" variant="solid">
                Documentation
              </Button>
            </Link>

            <Link href="https://support.teksystem.com/" isExternal>
              <Button w="100%" h="44px" mb="6px" variant="outline" borderColor={borderButton}>
                Support Portal
              </Button>
            </Link>
          </Flex>
        </MenuList>
      </Menu>

      {/* Theme toggle */}
      <Button
        variant="no-hover"
        bg="transparent"
        p="0px"
        minW="unset"
        minH="unset"
        h="18px"
        w="max-content"
        onClick={toggleColorMode}
        aria-label="Toggle color mode"
      >
        <Icon
          me="10px"
          h="18px"
          w="18px"
          color={navbarIcon}
          as={colorMode === 'light' ? IoMdMoon : IoMdSunny}
        />
      </Button>

      {/* Profile menu */}
      <Menu>
        <MenuButton p="0px">
          <Avatar
            _hover={{ cursor: 'pointer' }}
            name="Alex Morgan"
            bg="#0B3B75"
            size="sm"
            w="40px"
            h="40px"
          />
        </MenuButton>

        <MenuList boxShadow={shadow} p="0px" mt="10px" borderRadius="12px" bg={menuBg} border="none">
          <Flex w="100%" mb="0px">
            <Text
              ps="20px"
              pt="12px"
              pb="10px"
              w="100%"
              borderBottom="1px solid"
              borderColor={useColorModeValue('#E6ECFA', 'rgba(135, 140, 189, 0.08)')}
              fontSize="sm"
              fontWeight="700"
              color={textColor}
            >
              👋&nbsp; Hey, Alex
            </Text>
          </Flex>

          <Flex flexDirection="column" p="10px" gap="6px">
            <MenuItem px="14px" _hover={{ bg: 'none' }}>
              <Text fontSize="sm">Profile Settings</Text>
            </MenuItem>

            <MenuItem px="14px" _hover={{ bg: 'none' }}>
              <Text fontSize="sm">Team Settings</Text>
            </MenuItem>

            <MenuItem px="14px" _hover={{ bg: 'none' }}>
              <Text fontSize="sm">API Keys</Text>
            </MenuItem>

            <MenuItem px="14px" _hover={{ bg: 'none' }} color="red.400">
              <Text fontSize="sm">Log out</Text>
            </MenuItem>
          </Flex>
        </MenuList>
      </Menu>
    </Flex>
  );
}

HeaderLinks.propTypes = {
  variant: PropTypes.string,
  fixed: PropTypes.bool,
  secondary: PropTypes.bool,
  onOpen: PropTypes.func,
};
