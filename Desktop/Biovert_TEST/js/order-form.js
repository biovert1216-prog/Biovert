(function () {
  const forms = Array.from(document.querySelectorAll('form[data-order-form]'));
  if (!forms.length) {
    return;
  }

  // Keep the current form markup and validation intact while sending the submission to n8n.
  const webhookUrl = window.N8N_WEBHOOK_URL || window.VITE_N8N_WEBHOOK_URL || 'https://mohamedsaoud.app.n8n.cloud/webhook-test/10263f68-c55c-4bef-b280-092113c177ed';

  const applyStatus = (statusBox, message, isError) => {
    statusBox.textContent = message;
    statusBox.style.display = 'block';
    statusBox.style.background = isError ? 'rgba(220, 38, 38, 0.1)' : 'rgba(50, 179, 108, 0.12)';
    statusBox.style.color = isError ? '#b91c1c' : '#166534';
    statusBox.style.border = `1px solid ${isError ? 'rgba(220, 38, 38, 0.2)' : 'rgba(50, 179, 108, 0.25)'}`;
  };

  const resetStatus = (statusBox) => {
    statusBox.style.display = 'none';
    statusBox.textContent = '';
  };

  const validateForm = (form) => {
    const nameInput = form.querySelector('input[name="name"]');
    const phoneInput = form.querySelector('input[name="phone"]');
    const emailInput = form.querySelector('input[name="email"]');

    const nameValue = (nameInput?.value || '').toString().trim();
    const phoneValue = (phoneInput?.value || '').toString().trim();
    const emailValue = (emailInput?.value || '').toString().trim();

    if (!nameValue) {
      nameInput?.setCustomValidity('الاسم الكامل مطلوب');
      nameInput?.focus();
      form.reportValidity();
      return false;
    }
    nameInput?.setCustomValidity('');

    if (!phoneValue) {
      phoneInput?.setCustomValidity('رقم الهاتف مطلوب');
      phoneInput?.focus();
      form.reportValidity();
      return false;
    }
    phoneInput?.setCustomValidity('');

    if (emailValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      emailInput?.setCustomValidity('يرجى إدخال بريد إلكتروني صحيح');
      emailInput?.focus();
      form.reportValidity();
      return false;
    }
    emailInput?.setCustomValidity('');

    return form.checkValidity();
  };

  const getFieldValue = (form, fieldName) => {
    const field = form.querySelector(`[name="${fieldName}"]`);
    return (field?.value || '').toString().trim();
  };

  const buildPayload = (form) => ({
    name: getFieldValue(form, 'name'),
    phone: getFieldValue(form, 'phone'),
    email: getFieldValue(form, 'email'),
    message: getFieldValue(form, 'message') || getFieldValue(form, 'comment')
  });

  const sendToWebhook = async (payload) => {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    return response;
  };

  forms.forEach((form) => {
    const submitButton = form.querySelector('button[type="submit"]');
    const statusBox = form.querySelector('[data-form-status]');

    if (!submitButton || !statusBox) {
      return;
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!webhookUrl) {
        applyStatus(statusBox, 'لم يتم تكوين رابط الإرسال بعد. يرجى التواصل معنا مباشرةً.', true);
        return;
      }

      if (!validateForm(form)) {
        return;
      }

      const originalLabel = submitButton.textContent;
      submitButton.disabled = true;
      submitButton.textContent = 'جاري الإرسال...';
      resetStatus(statusBox);

      try {
        const payload = buildPayload(form);
        await sendToWebhook(payload);

        applyStatus(statusBox, 'شكرًا لك! تم إرسال طلبك بنجاح وسنتواصل معك قريبًا.', false);
        form.reset();
      } catch (error) {
        console.error('Contact form submission failed:', error);
        applyStatus(statusBox, 'تعذر إرسال طلبك الآن. يرجى المحاولة مرة أخرى أو التواصل معنا مباشرةً.', true);
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalLabel;
      }
    });
  });
})();
