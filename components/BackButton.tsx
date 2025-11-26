import { Button, HStack, Text } from "@chakra-ui/react";
import { useRouter } from "next/router";
import { useI18n } from "../contexts/I18nContext";

interface BackButtonProps {
  onClick?: () => void;
  label?: string;
}

export function BackButton({ onClick, label }: BackButtonProps) {
  const router = useRouter();
  const { t } = useI18n();

  const handleBack = () => {
    if (onClick) {
      onClick();
    } else {
      // 如果当前页面不是首页，返回首页；否则返回上一页
      if (router.pathname !== "/") {
        router.push("/");
      } else {
        router.back();
      }
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleBack}
      leftIcon={
        <Text fontSize="lg">←</Text>
      }
    >
      {label || t("common.back")}
    </Button>
  );
}

