package vn.htqltd.modules.company.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import vn.htqltd.exception.BusinessException;
import vn.htqltd.modules.company.document.Company;
import vn.htqltd.modules.company.repository.CompanyRepository;

@Service
@RequiredArgsConstructor
public class CompanyAccessService {

    private final CompanyRepository companyRepository;

    public Company getEmployerCompany(String userId) {
        return companyRepository.findByOwnerIdsContainingAndDeletedFalse(userId)
                .orElseThrow(() -> BusinessException.notFound("Bạn chưa tạo hồ sơ công ty"));
    }

    public Company assertOwner(String userId, String companyId) {
        Company company = companyRepository.findById(companyId)
                .filter(c -> !c.isDeleted())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy công ty"));
        if (company.getOwnerIds() == null || !company.getOwnerIds().contains(userId)) {
            throw BusinessException.forbidden("FORBIDDEN", "Bạn không có quyền thao tác trên công ty này");
        }
        return company;
    }

    public boolean isOwner(String userId, String companyId) {
        if (userId == null || companyId == null) {
            return false;
        }
        return companyRepository.findById(companyId)
                .filter(c -> !c.isDeleted())
                .map(c -> c.getOwnerIds() != null && c.getOwnerIds().contains(userId))
                .orElse(false);
    }
}
